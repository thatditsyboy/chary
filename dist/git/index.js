"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseDiff = exports.parseCommits = exports.execGit = exports.getDiff = exports.getCommits = void 0;
var adapter_1 = require("./adapter");
Object.defineProperty(exports, "getCommits", { enumerable: true, get: function () { return adapter_1.getCommits; } });
Object.defineProperty(exports, "getDiff", { enumerable: true, get: function () { return adapter_1.getDiff; } });
Object.defineProperty(exports, "execGit", { enumerable: true, get: function () { return adapter_1.execGit; } });
Object.defineProperty(exports, "parseCommits", { enumerable: true, get: function () { return adapter_1.parseCommits; } });
Object.defineProperty(exports, "parseDiff", { enumerable: true, get: function () { return adapter_1.parseDiff; } });
