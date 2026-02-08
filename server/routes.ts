import type { Express } from "express";
import { createServer, type Server } from "node:http";

export async function registerRoutes(app: Express): Promise<Server> {
  // put application routes here
  // prefix all routes with /api

  app.get('/api/trust-score/:userId', (req, res) => {
    const { userId } = req.params;
    const mockScore = {
      userId,
      totalPurchases: 0,
      totalRefunds: 0,
      ratio: 0,
      flagged: false,
      suspended: false,
      trustLevel: 'excellent',
      lastUpdated: new Date().toISOString(),
    };
    
    const trustLevel = mockScore.ratio === 0 ? 'excellent' 
      : mockScore.ratio < 0.05 ? 'good'
      : mockScore.ratio < 0.10 ? 'fair'
      : mockScore.ratio < 0.15 ? 'at_risk'
      : 'flagged';
    
    res.json({
      ...mockScore,
      trustLevel,
      message: mockScore.flagged 
        ? 'Account flagged for review. Gold Credit purchases temporarily suspended.'
        : 'Account in good standing.',
    });
  });

  app.post('/api/trust-score/report', (req, res) => {
    const { userId, totalPurchases, totalRefunds, ratio } = req.body;
    const flagged = ratio > 0.15 && totalPurchases >= 3;
    
    res.json({
      userId,
      flagged,
      suspended: flagged,
      action: flagged ? 'manual_review_required' : 'none',
      message: flagged 
        ? 'Account has been flagged. Refund-to-purchase ratio exceeds 15%. Gold Credit purchases suspended pending manual review.'
        : 'Trust score within acceptable range.',
    });
  });

  const httpServer = createServer(app);

  return httpServer;
}
