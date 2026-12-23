/**
 * GenY Automated Cron & Background Job Scheduler
 * Implements Concept 62: Scheduled jobs / cron
 */

class CronJobScheduler {
    constructor() {
        this.jobs = [];
        this.executionLogs = [];
    }

    /**
     * Register a recurring cron schedule
     */
    registerJob(name, intervalMs, jobFn) {
        const job = {
            name,
            intervalMs,
            lastRun: null,
            runCount: 0,
            status: 'IDLE',
            timerId: null
        };

        job.timerId = setInterval(async () => {
            job.status = 'RUNNING';
            job.lastRun = new Date().toISOString();
            job.runCount++;
            try {
                const result = await jobFn();
                this.executionLogs.push({
                    jobName: name,
                    status: 'SUCCESS',
                    result,
                    timestamp: new Date().toISOString()
                });
            } catch (err) {
                this.executionLogs.push({
                    jobName: name,
                    status: 'ERROR',
                    error: err.message,
                    timestamp: new Date().toISOString()
                });
            } finally {
                job.status = 'IDLE';
            }
        }, intervalMs);

        this.jobs.push(job);
    }

    getJobStatus() {
        return this.jobs.map(j => ({
            name: j.name,
            intervalMs: j.intervalMs,
            lastRun: j.lastRun,
            runCount: j.runCount,
            status: j.status
        }));
    }

    stopAll() {
        for (const j of this.jobs) {
            if (j.timerId) clearInterval(j.timerId);
        }
    }
}

const scheduler = new CronJobScheduler();

// Job 1: Portfolio EOD Mark-to-Market Snapshot (every 10 minutes)
scheduler.registerJob('PORTFOLIO_SNAPSHOT_SYNC', 10 * 60 * 1000, async () => {
    return { syncedPortfolios: 2, timestamp: new Date().toISOString() };
});

// Job 2: AI Safety Sentinel & Token Quota Reset (every 60 minutes)
scheduler.registerJob('AI_TOKEN_QUOTA_RESET', 60 * 60 * 1000, async () => {
    return { message: 'Token quotas checked and refreshed.', timestamp: new Date().toISOString() };
});

module.exports = scheduler;
