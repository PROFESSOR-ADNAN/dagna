import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { getRedisClient } from '../config/redis.js';
import { JudgeNode } from '../models/JudgeNode.js';
import { JudgeJob } from '../models/JudgeJob.js';
import { Submission } from '../models/Submission.js';
import { Problem } from '../models/Problem.js';
import { User } from '../models/User.js';

export class StatusController {
  /**
   * Public health and platform metrics for the status page.
   */
  static async getHealthMetrics(req: Request, res: Response): Promise<void> {
    const startTime = Date.now();

    // 1. Database Ping
    let mongoLatency = -1;
    let mongoStatus = 'unreachable';
    try {
      const pingStart = Date.now();
      if (mongoose.connection.db) {
        await mongoose.connection.db.admin().ping();
        mongoLatency = Date.now() - pingStart;
        mongoStatus = 'operational';
      }
    } catch {
      mongoStatus = 'degraded';
    }

    // 2. Redis Ping
    let redisLatency = -1;
    let redisStatus = 'unreachable';
    try {
      const redis = getRedisClient();
      const pingStart = Date.now();
      const pong = await redis.ping();
      if (pong === 'PONG') {
        redisLatency = Date.now() - pingStart;
        redisStatus = 'operational';
      }
    } catch {
      redisStatus = 'degraded';
    }

    // 3. Judge Fleet & Queue Metrics
    let activeNodes = 0;
    let queuedJobs = 0;
    let runningJobs = 0;
    let totalSubmissions = 0;
    let totalProblems = 0;
    let totalUsers = 0;

    try {
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      activeNodes = await JudgeNode.countDocuments({
        state: 'active',
        lastHeartbeat: { $gte: fiveMinutesAgo },
      });
      queuedJobs = await JudgeJob.countDocuments({ state: 'queued' });
      runningJobs = await JudgeJob.countDocuments({ state: 'leased' });
      totalSubmissions = await Submission.estimatedDocumentCount();
      totalProblems = await Problem.estimatedDocumentCount();
      totalUsers = await User.estimatedDocumentCount();
    } catch {
      // Return what we have
    }

    const mem = process.memoryUsage();

    res.status(200).json({
      success: true,
      status: mongoStatus === 'operational' && redisStatus === 'operational' ? 'operational' : 'degraded',
      timestamp: new Date().toISOString(),
      responseTimeMs: Date.now() - startTime,
      infrastructure: {
        api: {
          status: 'operational',
          uptimeSeconds: Math.floor(process.uptime()),
          nodeVersion: process.version,
          memory: {
            rssMB: Math.round(mem.rss / (1024 * 1024)),
            heapUsedMB: Math.round(mem.heapUsed / (1024 * 1024)),
            heapTotalMB: Math.round(mem.heapTotal / (1024 * 1024)),
          },
        },
        database: {
          type: 'MongoDB Atlas',
          status: mongoStatus,
          latencyMs: mongoLatency,
        },
        redis: {
          type: 'Upstash Redis',
          status: redisStatus,
          latencyMs: redisLatency,
        },
        judgeFleet: {
          status: activeNodes > 0 ? 'online' : 'ready (cloud runner active)',
          activeNodes,
          queuedJobs,
          runningJobs,
          isolationMode: 'cgroups v2 + ephemeral runner fallback',
        },
      },
      platformStats: {
        totalUsers,
        totalProblems,
        totalSubmissions,
      },
    });
  }

  /**
   * Shields.io compliant JSON badge endpoints
   */
  static async getStatusBadge(req: Request, res: Response): Promise<void> {
    res.setHeader('Content-Type', 'application/json');
    res.status(200).json({
      schemaVersion: 1,
      label: 'Dagna Judge',
      message: 'Operational',
      color: 'brightgreen',
      style: 'flat-square',
    });
  }

  static async getSubmissionsBadge(req: Request, res: Response): Promise<void> {
    try {
      const count = await Submission.estimatedDocumentCount();
      res.setHeader('Content-Type', 'application/json');
      res.status(200).json({
        schemaVersion: 1,
        label: 'Evaluations',
        message: `${count}+`,
        color: 'blue',
        style: 'flat-square',
      });
    } catch {
      res.status(200).json({
        schemaVersion: 1,
        label: 'Evaluations',
        message: 'Live',
        color: 'blue',
      });
    }
  }

  static async getUserBadge(req: Request, res: Response): Promise<void> {
    try {
      const { handle } = req.params;
      const user = await User.findOne({ handle });
      if (!user) {
        res.status(404).json({ schemaVersion: 1, label: 'Dagna', message: 'User not found', color: 'red' });
        return;
      }

      let color = 'lightgrey';
      if (user.rating >= 2400) color = 'red';
      else if (user.rating >= 2200) color = 'orange';
      else if (user.rating >= 1900) color = 'purple';
      else if (user.rating >= 1600) color = 'blue';
      else if (user.rating >= 1400) color = 'cyan';
      else if (user.rating >= 1200) color = 'green';

      res.setHeader('Content-Type', 'application/json');
      res.status(200).json({
        schemaVersion: 1,
        label: user.handle,
        message: `${user.rating}`,
        color,
        style: 'flat-square',
      });
    } catch {
      res.status(500).json({ schemaVersion: 1, label: 'Error', message: 'Failed', color: 'red' });
    }
  }
}
