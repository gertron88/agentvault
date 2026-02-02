/**
 * API Usage Tracking Service
 * Monitors AI API spending across providers
 */
import type { ApiUsage } from '../types.js';
export declare class ApiUsageService {
    private openaiKey?;
    constructor(config: {
        openaiKey?: string;
    });
    /**
     * Get OpenAI usage for a date range
     * Requires an admin API key
     */
    getOpenAiUsage(startDate: Date, endDate: Date): Promise<ApiUsage | null>;
    /**
     * Get OpenAI costs (reconciled to billing)
     */
    getOpenAiCosts(startDate: Date, endDate: Date): Promise<number | null>;
}
/**
 * Local Anthropic Usage Tracker
 * Since Anthropic doesn't have a usage API, we track locally
 */
export declare class AnthropicUsageTracker {
    private usageLog;
    private static PRICING;
    /**
     * Log a usage event
     * Call this after each Anthropic API call
     */
    logUsage(model: string, inputTokens: number, outputTokens: number): void;
    /**
     * Get usage summary for a period
     */
    getUsage(startDate: Date, endDate: Date): ApiUsage;
    /**
     * Load usage log from storage
     */
    loadFromStorage(data: typeof this.usageLog): void;
    /**
     * Export usage log for storage
     */
    exportForStorage(): typeof this.usageLog;
    /**
     * Prune old entries (keep last N days)
     */
    prune(daysToKeep: number): void;
}
declare const _default: {
    ApiUsageService: typeof ApiUsageService;
    AnthropicUsageTracker: typeof AnthropicUsageTracker;
};
export default _default;
//# sourceMappingURL=api-usage.d.ts.map