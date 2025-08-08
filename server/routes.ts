import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { youTubeService } from "./youtube";
import { insertSongRequestSchema, insertVoteSchema, insertTipSchema, insertFeedbackSchema } from "@shared/schema";

// Store active WebSocket connections
const clients = new Set<WebSocket>();

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // Setup WebSocket server
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws) => {
    clients.add(ws);
    console.log('Client connected to WebSocket');
    
    ws.on('close', () => {
      clients.delete(ws);
      console.log('Client disconnected from WebSocket');
    });
    
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });
  });
  
  // Broadcast to all connected clients
  function broadcast(message: any) {
    const data = JSON.stringify(message);
    clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    });
  }

  // Get client IP address
  function getClientIP(req: any): string {
    return req.headers['x-forwarded-for']?.split(',')[0] || 
           req.connection.remoteAddress || 
           req.socket.remoteAddress || 
           '127.0.0.1';
  }

  // Song request routes
  app.get('/api/song-requests', async (req, res) => {
    try {
      const requests = await storage.getSongRequests();
      res.json(requests);
    } catch (error) {
      console.error('Error fetching song requests:', error);
      res.status(500).json({ error: 'Failed to fetch song requests' });
    }
  });

  app.post('/api/song-requests', async (req, res) => {
    try {
      const validatedData = insertSongRequestSchema.parse(req.body);
      
      // Search YouTube for the song
      const query = `${validatedData.songTitle} ${validatedData.artist}`;
      const youtubeResult = await youTubeService.searchSong(query);
      
      const requestData = {
        ...validatedData,
        youtubeUrl: youtubeResult?.url,
        youtubeThumbnail: youtubeResult?.thumbnail,
        youtubeDuration: youtubeResult?.duration,
      };
      
      const songRequest = await storage.createSongRequest(requestData);
      
      // Broadcast update to all connected clients
      broadcast({ 
        type: 'song-request-added', 
        data: songRequest,
        youtube: youtubeResult 
      });
      
      res.status(201).json(songRequest);
    } catch (error) {
      console.error('Error creating song request:', error);
      res.status(400).json({ error: 'Failed to create song request' });
    }
  });

  app.put('/api/song-requests/:id/status', async (req, res) => {
    try {
      const { id } = req.params;
      const { status, djFeedback } = req.body;
      
      const playedAt = status === 'playing' ? new Date() : undefined;
      const updatedRequest = await storage.updateSongRequestStatus(id, status, playedAt, djFeedback);
      
      if (!updatedRequest) {
        return res.status(404).json({ error: 'Song request not found' });
      }
      
      // Broadcast update to all connected clients
      broadcast({ 
        type: 'song-request-updated', 
        data: updatedRequest 
      });
      
      res.json(updatedRequest);
    } catch (error) {
      console.error('Error updating song request:', error);
      res.status(500).json({ error: 'Failed to update song request' });
    }
  });

  app.delete('/api/song-requests/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteSongRequest(id);
      
      // Broadcast update to all connected clients
      broadcast({ 
        type: 'song-request-deleted', 
        data: { id } 
      });
      
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting song request:', error);
      res.status(500).json({ error: 'Failed to delete song request' });
    }
  });

  // Vote routes
  app.post('/api/votes', async (req, res) => {
    try {
      const ipAddress = getClientIP(req);
      const voteData = { ...insertVoteSchema.parse(req.body), ipAddress };
      
      // Check if user already voted for this request
      const hasVoted = await storage.hasUserVoted(voteData.songRequestId, ipAddress);
      if (hasVoted) {
        return res.status(409).json({ error: 'You have already voted for this song' });
      }
      
      const vote = await storage.createVote(voteData);
      
      // Get updated requests to broadcast new vote counts
      const requests = await storage.getSongRequests();
      broadcast({ 
        type: 'votes-updated', 
        data: requests 
      });
      
      res.status(201).json(vote);
    } catch (error) {
      console.error('Error creating vote:', error);
      res.status(400).json({ error: 'Failed to create vote' });
    }
  });

  // Stats route
  app.get('/api/stats', async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  // Song search route
  app.get('/api/search-songs', async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ error: 'Query parameter is required' });
      }
      
      const results = await youTubeService.searchSongs(query, 10);
      res.json(results || []);
    } catch (error) {
      console.error('Error searching songs:', error);
      res.status(500).json({ error: 'Failed to search songs' });
    }
  });

  // Tips routes
  app.post('/api/tips', async (req, res) => {
    try {
      const validatedData = insertTipSchema.parse(req.body);
      
      // For now, create tip without Daraja API integration
      // In production, you would integrate with Daraja API here
      const tip = await storage.createTip({
        ...validatedData,
        phoneNumber: validatedData.phoneNumber,
        status: 'pending' // Will be updated when M-Pesa payment completes
      });
      
      // Simulate Daraja API response
      const checkoutRequestID = `ws_CO_${Date.now()}`;
      
      // Broadcast tip notification
      broadcast({ 
        type: 'tip-received', 
        data: { amount: validatedData.amount, tipper: validatedData.tipper, message: validatedData.message, currency: 'KSH' }
      });
      
      res.status(201).json({ 
        success: true, 
        tip, 
        checkoutRequestID,
        message: 'M-Pesa prompt sent to your phone'
      });
    } catch (error) {
      console.error('Error creating tip:', error);
      res.status(400).json({ error: 'Failed to create tip' });
    }
  });

  app.get('/api/tips', async (req, res) => {
    try {
      const tips = await storage.getTips();
      res.json(tips);
    } catch (error) {
      console.error('Error fetching tips:', error);
      res.status(500).json({ error: 'Failed to fetch tips' });
    }
  });

  // Feedback routes
  app.post('/api/feedback', async (req, res) => {
    try {
      const validatedData = insertFeedbackSchema.parse(req.body);
      const feedback = await storage.createFeedback(validatedData);
      
      // Broadcast feedback notification to DJs
      broadcast({ 
        type: 'feedback-received', 
        data: feedback 
      });
      
      res.status(201).json(feedback);
    } catch (error) {
      console.error('Error creating feedback:', error);
      res.status(400).json({ error: 'Failed to create feedback' });
    }
  });

  app.get('/api/feedback', async (req, res) => {
    try {
      const feedback = await storage.getFeedback();
      res.json(feedback);
    } catch (error) {
      console.error('Error fetching feedback:', error);
      res.status(500).json({ error: 'Failed to fetch feedback' });
    }
  });

  // QR Code route - returns the URL for QR code generation
  app.get('/api/qr-code-url', (req, res) => {
    const domains = process.env.REPLIT_DOMAINS ? process.env.REPLIT_DOMAINS.split(',')[0] : 'localhost:5000';
    const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
    const url = `${protocol}://${domains}`;
    res.json({ url });
  });

  return httpServer;
}
