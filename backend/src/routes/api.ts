import { Router } from 'express'
import { authMiddleware } from '../middleware/auth.js'
import { linkedinController } from '../controllers/linkedinController.js'
import { plannerController } from '../controllers/plannerController.js'
import { postsController } from '../controllers/postsController.js'
import { analyticsController } from '../controllers/analyticsController.js'
import { insightsController } from '../controllers/insightsController.js'
import { automationController } from '../controllers/automationController.js'
import { aiController } from '../controllers/aiController.js'

export const apiRouter = Router()

// Public OAuth callback from LinkedIn
apiRouter.get('/linkedin/callback', (req, res, next) => {
  linkedinController.handleCallback(req as any, res).catch(next)
})

// All other endpoints require authenticated workspace context
apiRouter.use(authMiddleware as any)

// User & Workspace me
apiRouter.get('/auth/me', (req: any, res) => {
  res.json({
    userId: req.userId,
    workspaceId: req.workspaceId,
    user: req.user,
  })
})

// LinkedIn Integration
apiRouter.get('/linkedin/config', (req: any, res, next) => {
  linkedinController.getConfig(req, res).catch(next)
})
apiRouter.post('/linkedin/config', (req: any, res, next) => {
  linkedinController.saveConfig(req, res).catch(next)
})
apiRouter.get('/linkedin/auth-url', (req: any, res, next) => {
  linkedinController.getAuthUrl(req, res).catch(next)
})
apiRouter.get('/linkedin/login', (req: any, res, next) => {
  linkedinController.directLogin(req, res).catch(next)
})
apiRouter.get('/linkedin/account', (req: any, res, next) => {
  linkedinController.getAccountStatus(req, res).catch(next)
})
apiRouter.get('/linkedin/status', (req: any, res, next) => {
  linkedinController.getAccountStatus(req, res).catch(next)
})
apiRouter.post('/linkedin/connect-manual', (req: any, res, next) => {
  linkedinController.connectManual(req, res).catch(next)
})
apiRouter.post('/linkedin/disconnect', (req: any, res, next) => {
  linkedinController.disconnect(req, res).catch(next)
})

// Weekly Content Planner & Approval Workflow
apiRouter.get('/planner/current-week', (req: any, res, next) => {
  plannerController.getCurrentWeek(req, res).catch(next)
})
apiRouter.post('/planner/generate-week', (req: any, res, next) => {
  plannerController.generateWeeklyPlan(req, res).catch(next)
})
apiRouter.post('/planner/approve-all', (req: any, res, next) => {
  plannerController.approveAllWeekly(req, res).catch(next)
})
apiRouter.post('/planner/posts/:id/approve', (req: any, res, next) => {
  plannerController.approvePost(req, res).catch(next)
})
apiRouter.post('/planner/posts/:id/reject', (req: any, res, next) => {
  plannerController.rejectPost(req, res).catch(next)
})

// Posts Management
apiRouter.get('/posts', (req: any, res, next) => {
  postsController.getPosts(req, res).catch(next)
})
apiRouter.post('/posts', (req: any, res, next) => {
  postsController.createPost(req, res).catch(next)
})
apiRouter.put('/posts/:id', (req: any, res, next) => {
  postsController.updatePost(req, res).catch(next)
})
apiRouter.post('/posts/:id/publish-now', (req: any, res, next) => {
  postsController.publishNow(req, res).catch(next)
})
apiRouter.delete('/posts/:id', (req: any, res, next) => {
  postsController.deletePost(req, res).catch(next)
})

// Analytics & Insights
apiRouter.get('/analytics/overview', (req: any, res, next) => {
  analyticsController.getOverview(req, res).catch(next)
})
apiRouter.get('/analytics/timeseries', (req: any, res, next) => {
  analyticsController.getTimeseries(req, res).catch(next)
})
apiRouter.post('/analytics/sync', (req: any, res, next) => {
  analyticsController.syncMetrics(req, res).catch(next)
})
apiRouter.get('/insights', (req: any, res, next) => {
  insightsController.getInsights(req, res).catch(next)
})

// Automation & AI Studio
apiRouter.get('/automation/settings', (req: any, res, next) => {
  automationController.getSettings(req, res).catch(next)
})
apiRouter.put('/automation/settings', (req: any, res, next) => {
  automationController.updateSettings(req, res).catch(next)
})
apiRouter.post('/ai/improve-hook', (req: any, res, next) => {
  aiController.improveHook(req, res).catch(next)
})
apiRouter.post('/ai/polish-draft', (req: any, res, next) => {
  aiController.polishDraft(req, res).catch(next)
})
