"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantContext = void 0;
const async_hooks_1 = require("async_hooks");
class TenantContext {
    static run(callback) {
        return this.storage.run(new Map(), callback);
    }
    static setTenantId(tenantId) {
        const store = this.storage.getStore();
        if (store) {
            store.set('tenantId', tenantId);
        }
    }
    static getTenantId() {
        var _a;
        return (_a = this.storage.getStore()) === null || _a === void 0 ? void 0 : _a.get('tenantId');
    }
    static setSchemaName(schemaName) {
        const store = this.storage.getStore();
        if (store) {
            store.set('schemaName', schemaName);
        }
    }
    static getSchemaName() {
        var _a;
        return (_a = this.storage.getStore()) === null || _a === void 0 ? void 0 : _a.get('schemaName');
    }
}
exports.TenantContext = TenantContext;
TenantContext.storage = new async_hooks_1.AsyncLocalStorage();
//# sourceMappingURL=tenant.context.js.map