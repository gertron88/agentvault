"use strict";
/**
 * API Usage Tracking Service
 * Monitors AI API spending across providers
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnthropicUsageTracker = exports.ApiUsageService = void 0;
const OPENAI_API_BASE = 'https://api.openai.com/v1';
class ApiUsageService {
    openaiKey;
    constructor(config) {
        this.openaiKey = config.openaiKey;
    }
    /**
     * Get OpenAI usage for a date range
     * Requires an admin API key
     */
    async getOpenAiUsage(startDate, endDate) {
        if (!this.openaiKey) {
            return null;
        }
        try {
            // OpenAI Usage API endpoint
            const response = await fetch(`${OPENAI_API_BASE}/organization/usage?start_time=${Math.floor(startDate.getTime() / 1000)}&end_time=${Math.floor(endDate.getTime() / 1000)}`, {
                headers: {
                    'Authorization': `Bearer ${this.openaiKey}`,
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) {
                console.error(`OpenAI Usage API error: ${response.status}`);
                return null;
            }
            const data = await response.json();
            // Process the response into our format
            const breakdown = [];
            let totalCost = 0;
            let totalTokens = 0;
            if (data.data) {
                for (const bucket of data.data) {
                    if (bucket.results) {
                        for (const result of bucket.results) {
                            const cost = result.cost || 0;
                            totalCost += cost;
                            totalTokens += (result.input_tokens || 0) + (result.output_tokens || 0);
                            breakdown.push({
                                model: result.model || 'unknown',
                                inputTokens: result.input_tokens || 0,
                                outputTokens: result.output_tokens || 0,
                                cost,
                                requestCount: result.num_requests || 0,
                            });
                        }
                    }
                }
            }
            return {
                provider: 'openai',
                periodStart: startDate.toISOString(),
                periodEnd: endDate.toISOString(),
                totalCost,
                totalTokens,
                breakdown,
            };
        }
        catch (error) {
            console.error('Failed to fetch OpenAI usage:', error);
            return null;
        }
    }
    /**
     * Get OpenAI costs (reconciled to billing)
     */
    async getOpenAiCosts(startDate, endDate) {
        if (!this.openaiKey) {
            return null;
        }
        try {
            const response = await fetch(`${OPENAI_API_BASE}/organization/costs?start_time=${Math.floor(startDate.getTime() / 1000)}&end_time=${Math.floor(endDate.getTime() / 1000)}`, {
                headers: {
                    'Authorization': `Bearer ${this.openaiKey}`,
                },
            });
            if (!response.ok) {
                return null;
            }
            const data = await response.json();
            return data.total_cost || 0;
        }
        catch {
            return null;
        }
    }
}
exports.ApiUsageService = ApiUsageService;
/**
 * Local Anthropic Usage Tracker
 * Since Anthropic doesn't have a usage API, we track locally
 */
class AnthropicUsageTracker {
    usageLog = [];
    // Anthropic pricing (as of 2025)
    static PRICING = {
        'claude-3-opus': { input: 0.015, output: 0.075 },
        'claude-3-sonnet': { input: 0.003, output: 0.015 },
        'claude-3-haiku': { input: 0.00025, output: 0.00125 },
        'claude-3-5-sonnet': { input: 0.003, output: 0.015 },
        'claude-3-5-haiku': { input: 0.0008, output: 0.004 },
        'claude-opus-4': { input: 0.015, output: 0.075 },
        'claude-sonnet-4': { input: 0.003, output: 0.015 },
    };
    /**
     * Log a usage event
     * Call this after each Anthropic API call
     */
    logUsage(model, inputTokens, outputTokens) {
        const pricing = AnthropicUsageTracker.PRICING[model] || { input: 0.003, output: 0.015 };
        const estimatedCost = (inputTokens / 1000000) * pricing.input +
            (outputTokens / 1000000) * pricing.output;
        this.usageLog.push({
            timestamp: new Date().toISOString(),
            model,
            inputTokens,
            outputTokens,
            estimatedCost,
        });
    }
    /**
     * Get usage summary for a period
     */
    getUsage(startDate, endDate) {
        const filtered = this.usageLog.filter(entry => {
            const ts = new Date(entry.timestamp);
            return ts >= startDate && ts <= endDate;
        });
        const byModel = new Map();
        for (const entry of filtered) {
            const existing = byModel.get(entry.model) || {
                model: entry.model,
                inputTokens: 0,
                outputTokens: 0,
                cost: 0,
                requestCount: 0,
            };
            existing.inputTokens += entry.inputTokens;
            existing.outputTokens += entry.outputTokens;
            existing.cost += entry.estimatedCost;
            existing.requestCount += 1;
            byModel.set(entry.model, existing);
        }
        const breakdown = Array.from(byModel.values());
        const totalCost = breakdown.reduce((sum, b) => sum + b.cost, 0);
        const totalTokens = breakdown.reduce((sum, b) => sum + b.inputTokens + b.outputTokens, 0);
        return {
            provider: 'anthropic',
            periodStart: startDate.toISOString(),
            periodEnd: endDate.toISOString(),
            totalCost,
            totalTokens,
            breakdown,
        };
    }
    /**
     * Load usage log from storage
     */
    loadFromStorage(data) {
        this.usageLog = data;
    }
    /**
     * Export usage log for storage
     */
    exportForStorage() {
        return [...this.usageLog];
    }
    /**
     * Prune old entries (keep last N days)
     */
    prune(daysToKeep) {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - daysToKeep);
        this.usageLog = this.usageLog.filter(entry => new Date(entry.timestamp) >= cutoff);
    }
}
exports.AnthropicUsageTracker = AnthropicUsageTracker;
exports.default = { ApiUsageService, AnthropicUsageTracker };
//# sourceMappingURL=api-usage.js.map