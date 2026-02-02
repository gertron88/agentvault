"use strict";
/**
 * AgentVault - Treasury and portfolio management for AI agents
 *
 * @packageDocumentation
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VERSION = exports.AnthropicUsageTracker = exports.ApiUsageService = exports.WalletGenerator = exports.MoralisService = exports.default = exports.AgentVault = void 0;
// Main class
var agentvault_js_1 = require("./agentvault.js");
Object.defineProperty(exports, "AgentVault", { enumerable: true, get: function () { return agentvault_js_1.AgentVault; } });
Object.defineProperty(exports, "default", { enumerable: true, get: function () { return __importDefault(agentvault_js_1).default; } });
// Services
var moralis_js_1 = require("./services/moralis.js");
Object.defineProperty(exports, "MoralisService", { enumerable: true, get: function () { return moralis_js_1.MoralisService; } });
var wallet_generator_js_1 = require("./services/wallet-generator.js");
Object.defineProperty(exports, "WalletGenerator", { enumerable: true, get: function () { return wallet_generator_js_1.WalletGenerator; } });
var api_usage_js_1 = require("./services/api-usage.js");
Object.defineProperty(exports, "ApiUsageService", { enumerable: true, get: function () { return api_usage_js_1.ApiUsageService; } });
Object.defineProperty(exports, "AnthropicUsageTracker", { enumerable: true, get: function () { return api_usage_js_1.AnthropicUsageTracker; } });
// Version
exports.VERSION = '0.1.0';
//# sourceMappingURL=index.js.map