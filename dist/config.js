"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadConfig = loadConfig;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const config_1 = require("./types/config");
const CONFIG_JSON = '.charyrc.json';
const CONFIG_TS = 'chary.config.ts';
async function loadConfig() {
    const cwd = process.cwd();
    const jsonPath = path_1.default.join(cwd, CONFIG_JSON);
    const tsPath = path_1.default.join(cwd, CONFIG_TS);
    if (fs_1.default.existsSync(jsonPath)) {
        try {
            const raw = fs_1.default.readFileSync(jsonPath, 'utf-8');
            const parsed = JSON.parse(raw);
            return { ...config_1.defaultConfig, ...parsed };
        }
        catch (e) {
            console.error(`Failed to parse ${CONFIG_JSON}:`, e);
            return config_1.defaultConfig;
        }
    }
    if (fs_1.default.existsSync(tsPath)) {
        try {
            // Dynamic import for TypeScript config
            const imported = await Promise.resolve(`${tsPath}`).then(s => __importStar(require(s)));
            const config = imported.default || imported.config || imported;
            return { ...config_1.defaultConfig, ...config };
        }
        catch (e) {
            console.error(`Failed to import ${CONFIG_TS}:`, e);
            return config_1.defaultConfig;
        }
    }
    return config_1.defaultConfig;
}
