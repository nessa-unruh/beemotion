// node_modules/zod/v4/core/util.js
function se(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function rt(e, t = "|") {
	return e.map((e) => ae(e)).join(t);
}
function lt(e, t) {
	return typeof t == "bigint" ? t.toString() : t;
}
var ft = class {
	constructor(e) {
		this._getter = e, this._value = void 0;
	}
	get value() {
		let e = this._getter;
		return e !== void 0 && (this._value = e(), this._getter = void 0), this._value;
	}
};
function i(e) {
	return new ft(e);
}
function a(e) {
	let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
	return e.slice(t, n);
}
function o(e, t, n) {
	Object.defineProperty(e, t, {
		value: n,
		writable: !0,
		enumerable: !0,
		configurable: !0
	});
}
function s(e) {
	let t = Object.getOwnPropertyDescriptor(e, "shape");
	return t?.get ? t.get.raw : t?.value;
}
function c(e) {
	return s(e._zod.def) ?? e._zod.def.shape;
}
function l(e, t, n) {
	Object.defineProperty(e, t, {
		get() {
			let e = n();
			return o(this, t, e), e;
		},
		enumerable: !0,
		configurable: !0
	});
}
function u(e, t, n) {
	t in e ? o(e, t, n) : e[t] = n;
}
function d(e, t, n, r) {
	let i = c(t);
	for (let a of n) {
		let n = Object.getOwnPropertyDescriptor(i, a);
		n.enumerable && (n.get ? l(e, a, () => {
			let e = t._zod.def.shape[a];
			return r ? r(e, a) : e;
		}) : u(e, a, r ? r(n.value, a) : n.value));
	}
}
function f(...e) {
	let t = {};
	for (let n of e) {
		let e = Object.getOwnPropertyDescriptors(n);
		Object.assign(t, e);
	}
	return Object.defineProperties({}, t);
}
function p(e) {
	return JSON.stringify(e);
}
var m = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {};
function h(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var ee = /* @__PURE__*/ i(() => {
	if (w.jitless || typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare")) return !1;
	try {
		return Function(""), !0;
	} catch {
		return !1;
	}
});
function te(e) {
	if (h(e) === !1) return !1;
	let t = e.constructor;
	if (t === void 0 || typeof t != "function") return !0;
	let n = t.prototype;
	return h(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
}
function ne(e) {
	return te(e) ? { ...e } : Array.isArray(e) ? [...e] : e instanceof Map ? new Map(e) : e instanceof Set ? new Set(e) : e;
}
var re = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function ie(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function g(e, t, n) {
	let r = new e._zod.constr(t ?? e._zod.def);
	return (!t || n?.parent) && (r._zod.parent = e), r;
}
function _(e) {
	let t = e;
	if (!t) return {};
	if (typeof t == "string") return { error: () => t };
	if (t?.message !== void 0) {
		if (t?.error !== void 0) throw Error("Cannot specify both `message` and `error` params");
		t.error = t.message;
	}
	return delete t.message, typeof t.error == "string" ? {
		...t,
		error: () => t.error
	} : t;
}
function ae(e) {
	return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
var oe = {
	safeint: [-(2 ** 53 - 1), 2 ** 53 - 1],
	int32: [-0x80000000, 0x7fffffff],
	uint32: [0, 0xffffffff],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}, e = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function ce(e, t) {
	let n = c(e), r = [];
	for (let e of Reflect.ownKeys(t)) {
		if (!Object.getOwnPropertyDescriptor(n, e)?.enumerable) throw Error(`Unrecognized key: "${String(e)}"`);
		t[e] && r.push(e);
	}
	return r;
}
function le(e, t) {
	let n = {};
	return d(n, e, Reflect.ownKeys(c(e))), function(e, t) {
		for (let n of Reflect.ownKeys(t)) {
			let r = Object.getOwnPropertyDescriptor(t, n);
			r.enumerable && (r.get ? l(e, n, () => t[n]) : u(e, n, r.value));
		}
	}(n, t), n;
}
function ue(e, t, n, r = "partial") {
	let i = t._zod.def.checks;
	if (i && i.length > 0) throw Error(`.${r}() cannot be used on object schemas containing refinements`);
	let a = n ? new Set(ce(t, n)) : void 0, o = {};
	return d(o, t, Reflect.ownKeys(c(t)), e && ((t, n) => a && !a.has(n) ? t : new e({
		type: "optional",
		innerType: t
	}))), g(t, f(t._zod.def, {
		shape: o,
		checks: []
	}));
}
function v(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function de(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function y(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function fe(e) {
	return typeof e == "string" ? e : e?.message;
}
function pe(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function me(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function b(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : fe(e.inst?._zod.def?.error?.(e)) ?? fe(a?.(e)) ?? fe(t?.error?.(e)) ?? fe(n.customError?.(e)) ?? fe(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
var he = /[\uD800-\uDBFF]/;
function ge(e) {
	let t = e.length;
	if (!he.test(e)) return t;
	let n = t;
	for (let r = 0; r < t - 1; r++) (e.charCodeAt(r) & 64512) == 55296 && (e.charCodeAt(r + 1) & 64512) == 56320 && (n--, r++);
	return n;
}
function _e(e) {
	return Array.isArray(e) ? "array" : typeof e == "string" ? "string" : "unknown";
}
function et(e) {
	let t = typeof e;
	switch (t) {
		case "number": return Number.isNaN(e) ? "nan" : "number";
		case "object":
			if (e === null) return "null";
			if (Array.isArray(e)) return "array";
			if (e && Object.getPrototypeOf(e) !== Object.prototype && "constructor" in e && e.constructor) return e.constructor.name;
	}
	return t;
}
function tt(...e) {
	let [t, n, r] = e;
	return typeof t == "string" ? {
		message: t,
		code: "custom",
		input: n,
		inst: r
	} : { ...t };
}
function x(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function nt(e, t, n) {
	return x(e, t, n, !1);
}
/*@__NO_SIDE_EFFECTS__*/
function t(e, t) {
	for (let n in e) {
		let r = e[n];
		Object.defineProperty(t, n, {
			configurable: !0,
			enumerable: !0,
			get() {
				return x(this, n, r(this));
			},
			set(e) {
				x(this, n, e);
			}
		});
	}
	return t;
}
function it(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : x(this, t, n.bind(this));
		},
		set(e) {
			x(this, t, e);
		}
	});
}
var at, ot = !1, st = {
	configurable: !0,
	get() {
		ot = !0;
	}
};
function S(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && at !== e._zod ? at = void 0 : (at = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, st);
			let e = ot;
			ot = !1;
			try {
				let r = n(this);
				return ot ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), ot ||= e, r;
			} catch (n) {
				throw delete this[t], ot ||= e, n;
			}
		},
		set(e) {
			Object.defineProperty(this, t, {
				configurable: !0,
				writable: !0,
				value: e
			});
		}
	}));
}
var ct = "~constantCatch", 
// node_modules/zod/v4/core/core.js
n, ut = {
	value: void 0,
	enumerable: !1
}, dt = "captureStackTrace" in Error ? Error : null;
/*@__NO_SIDE_EFFECTS__*/
function r(e, t, n, r) {
	function i(e) {
		this.def = e, this.constr = u, this.traits = /* @__PURE__ */ new Set();
	}
	i.prototype = {};
	let a = n, o = a && /* @__PURE__ */ new WeakSet();
	function s(n, r) {
		if (!n._zod) {
			ut.value = new i(r);
			try {
				Object.defineProperty(n, "_zod", ut);
			} finally {
				ut.value = void 0;
			}
		} else if (n._zod.traits.has(e)) return;
		if (n._zod.traits.add(e), t(n, r), o) {
			let e = Object.getPrototypeOf(n), t = n._zod.constr.prototype, r = e;
			for (; r && r !== t;) r = Object.getPrototypeOf(r);
			let i = r ?? e;
			o.has(i) || (o.add(i), function(e, t) {
				for (let n in t) {
					let r = Object.getOwnPropertyDescriptor(t, n);
					r.get ? Object.defineProperty(e, n, {
						...r,
						enumerable: !1
					}) : it(e, n, r.value);
				}
			}(i, a));
		}
		let s = u.prototype;
		for (let e in s) Object.prototype.hasOwnProperty.call(s, e) && (e in n || (n[e] = s[e].bind(n)));
	}
	let c = r?.Parent ?? Object;
	class l extends c {}
	function u(e) {
		let t = r?.Parent ? function(e) {
			let t = dt;
			if (t) {
				let n = t.stackTraceLimit;
				if (typeof n == "number") {
					try {
						t.stackTraceLimit = 0;
					} catch {
						return dt = null, new e();
					}
					try {
						return new e();
					} finally {
						t.stackTraceLimit = n;
					}
				}
			}
			return new e();
		}(l) : this;
		s(t, e);
		let n = t._zod.deferred;
		if (n) {
			for (let e of n) e();
			t._zod.deferred = void 0;
		}
		let i = globalThis.__zod_globalConfig?.postProcessor;
		return i && i(t), t;
	}
	return Object.defineProperty(l, "name", { value: e }), Object.defineProperty(u, "init", { value: s }), Object.defineProperty(u, Symbol.hasInstance, { value: (t) => r?.Parent && t instanceof r.Parent ? !0 : t?._zod?.traits?.has(e) }), Object.defineProperty(u, "name", { value: e }), u;
}
var C = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
}, pt = class extends Error {
	constructor(e) {
		super(`Encountered unidirectional transform during encode: ${e}`), this.name = "ZodEncodeError";
	}
};
(n = globalThis).__zod_globalConfig ?? (n.__zod_globalConfig = {});
var w = globalThis.__zod_globalConfig;
function T(e) {
	return e && Object.assign(w, e), w;
}
var mt = {
	get: 
	// node_modules/zod/v4/core/errors.js
	function() {
		let e = this._zod;
		return e.message ??= JSON.stringify(e.def, lt, 2), e.message;
	},
	set: function(e) {
		this._zod.message = e;
	},
	enumerable: !0,
	configurable: !0
}, ht = {
	value: void 0,
	enumerable: !1
}, gt = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), _t = /* @__PURE__ */ r("$ZodError", (e, t) => {
	e.name = "$ZodError", ht.value = t, Object.defineProperty(e, "issues", ht), ht.value = void 0, Object.defineProperty(e, "message", mt);
	let n = Object.getPrototypeOf(e);
	gt.has(n) || (gt.add(n), Object.defineProperty(n, "toString", {
		configurable: !0,
		enumerable: !1,
		get() {
			let e = () => this.message;
			return Object.defineProperty(this, "toString", {
				value: e,
				configurable: !0,
				writable: !0
			}), e;
		},
		set(e) {
			Object.defineProperty(this, "toString", {
				value: e,
				configurable: !0,
				writable: !0
			});
		}
	}));
});
function en(e, t, n) {
	return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, {
		value: n(),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : e[t] = n()), e[t];
}
function tn(e, t = (e) => e.message) {
	let n = {}, r = [];
	for (let i of e.issues) i.path.length > 0 ? en(n, i.path[0], () => []).push(t(i)) : r.push(t(i));
	return {
		formErrors: r,
		fieldErrors: n
	};
}
function nn(e, t = (e) => e.message) {
	let n = { _errors: [] }, r = (e, i = []) => {
		for (let a of e.issues) if (a.code === "invalid_union" && a.errors.length) a.errors.map((e) => r({ issues: e }, [...i, ...a.path]));
		else if (a.code === "invalid_key") r({ issues: a.issues }, [...i, ...a.path]);
		else if (a.code === "invalid_element") r({ issues: a.issues }, [...i, ...a.path]);
		else {
			let e = [...i, ...a.path];
			if (e.length === 0) n._errors.push(t(a));
			else {
				let r = n, i = 0;
				for (; i < e.length;) {
					let n = e[i], o = i === e.length - 1;
					if (n === "_errors") {
						o && r._errors.push(t(a)), i++;
						continue;
					}
					Object.prototype.hasOwnProperty.call(r, n) || Object.defineProperty(r, n, {
						value: { _errors: [] },
						enumerable: !0,
						writable: !0,
						configurable: !0
					});
					let s = r[n];
					o && s._errors.push(t(a)), r = s, i++;
				}
			}
		}
	};
	return r(e), n;
}
// node_modules/zod/v4/core/parse.js
function rn(e, t) {
	return {
		callee: t?.callee ?? e,
		Err: t?.Err
	};
}
var an = (e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new C();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => b(e, o, T())));
			throw m(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, on = (e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => b(e, o, T())));
			throw m(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, sn = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new C();
	return a.issues.length ? cn(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
};
function cn(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => b(e, n, T()))), n = t = void 0), r;
		},
		set error(e) {
			r = e, n = t = void 0;
		}
	};
}
var ln = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? cn(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
}, un = /* @__PURE__ */ Symbol.for("zod.compile.invalid"), dn = /* @__PURE__ */ Symbol.for("zod.compile.fallback"), fn = ((e, t, n) => {
	let r = e._zod.bag.validator;
	if (r !== void 0) {
		if (r(t) !== un) return !0;
		if (r.definite === !0 && n === void 0) return !1;
	}
	return function(e, t, n) {
		let r = n ? {
			...n,
			async: !1,
			abortEarly: !0
		} : {
			async: !1,
			abortEarly: !0
		}, i = e._zod.bag.fallbackRun, a;
		if (i ? (r[dn] = !0, a = i({
			value: t,
			issues: []
		}, r)) : a = e._zod.run({
			value: t,
			issues: []
		}, r), a instanceof Promise) throw new C();
		return a.issues.length === 0;
	}(e, t, n);
}), pn = async (e, t, n) => {
	let r = n ? {
		...n,
		async: !0,
		abortEarly: !0
	} : {
		async: !0,
		abortEarly: !0
	}, i = e._zod.run({
		value: t,
		issues: []
	}, r);
	return i instanceof Promise && (i = await i), i.issues.length === 0;
}, mn = (e) => {
	let t = an(e), n = (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return t(e, r, o, rn(n, a));
	};
	return n;
}, hn = (e) => {
	let t = an(e), n = (e, r, i, a) => t(e, r, i, rn(n, a));
	return n;
}, gn = (e) => {
	let t = on(e), n = async (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return await t(e, r, o, rn(n, a));
	};
	return n;
}, _n = (e) => {
	let t = on(e), n = async (e, r, i, a) => await t(e, r, i, rn(n, a));
	return n;
}, 
// node_modules/zod/v4/core/regexes.js
er = /^[cC][0-9a-z]{6,}$/, tr = /^[0-9a-z]+$/, nr = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/, rr = /^[0-9a-vA-V]{20}$/, ir = /^[A-Za-z0-9]{27}$/, ar = /^[a-zA-Z0-9_-]{21}$/, or = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, sr = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, cr = (e) => e ? RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, lr = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, ur = "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$", dr = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, fr = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, pr = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, mr = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, hr = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, gr = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/, _r = /^https?$/, ei = /^\+[1-9]\d{6,14}$/, ti = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))", ni = /*@__PURE__*/ function(e) {
	return RegExp(`^${e}$`);
}(ti);
function ri(e) {
	let t = "(?:[01]\\d|2[0-3]):[0-5]\\d";
	return typeof e.precision == "number" ? e.precision === -1 ? `${t}` : e.precision === 0 ? `${t}:[0-5]\\d` : `${t}:[0-5]\\d\\.\\d{${e.precision}}` : e.seconds ? `${t}:[0-5]\\d(?:\\.\\d+)?` : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
var ii = /^[\s\S]{0,}$/, ai = /^-?\d+$/, oi = /^-?\d+(?:\.\d+)?$/, si = /^(?:true|false)$/i, ci = /^[^A-Z]*$/, li = /^[^a-z]*$/, 
// node_modules/zod/v4/core/checks.js
E = /*@__PURE__*/ r("$ZodCheck", (e, t) => {
	var n;
	e._zod ??= {}, e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), ui = (e) => {
	let t = e.value;
	return t != null && t.length !== void 0;
}, di = {
	number: "number",
	bigint: "bigint",
	object: "date"
}, fi = /*@__PURE__*/ r("$ZodCheckLessThan", (e, t) => {
	E.init(e, t);
	let n = di[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value <= t.value : r.value < t.value) || r.issues.push({
			origin: di[typeof r.value] ?? n,
			code: "too_big",
			maximum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), pi = /*@__PURE__*/ r("$ZodCheckGreaterThan", (e, t) => {
	E.init(e, t);
	let n = di[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
			origin: di[typeof r.value] ?? n,
			code: "too_small",
			minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), mi = /*@__PURE__*/ r("$ZodCheckMultipleOf", (e, t) => {
	E.init(e, t), e._zod.check = (n) => {
		if (typeof n.value != typeof t.value) throw Error("Cannot mix number and bigint in multiple_of check.");
		(typeof n.value == "bigint" ? t.value !== BigInt(0) && n.value % t.value === BigInt(0) : function(e, t) {
			let n = e / t, r = Math.round(n), i = 4 * 2 ** -52 * Math.max(Math.abs(n), 1);
			return Math.abs(n - r) < i ? 0 : n - r;
		}(n.value, t.value) === 0) || n.issues.push({
			origin: typeof n.value,
			code: "not_multiple_of",
			divisor: t.value,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), hi = /*@__PURE__*/ r("$ZodCheckNumberFormat", (e, t) => {
	E.init(e, t), t.format = t.format || "float64";
	let n = t.format?.includes("int"), r = n ? "int" : "number", [i, a] = oe[t.format];
	e._zod.check = (o) => {
		let s = o.value;
		if (n) {
			if (!Number.isInteger(s)) {
				o.issues.push({
					expected: r,
					format: t.format,
					code: "invalid_type",
					continue: !1,
					input: s,
					inst: e
				});
				return;
			}
			if (!Number.isSafeInteger(s)) {
				s > 0 ? o.issues.push({
					input: s,
					code: "too_big",
					maximum: 2 ** 53 - 1,
					note: "Integers must be within the safe integer range.",
					inst: e,
					origin: r,
					inclusive: !0,
					continue: !t.abort
				}) : o.issues.push({
					input: s,
					code: "too_small",
					minimum: -(2 ** 53 - 1),
					note: "Integers must be within the safe integer range.",
					inst: e,
					origin: r,
					inclusive: !0,
					continue: !t.abort
				});
				return;
			}
		}
		s < i && o.issues.push({
			origin: "number",
			input: s,
			code: "too_small",
			minimum: i,
			inclusive: !0,
			inst: e,
			continue: !t.abort
		}), s > a && o.issues.push({
			origin: "number",
			input: s,
			code: "too_big",
			maximum: a,
			inclusive: !0,
			inst: e,
			continue: !t.abort
		});
	};
}), gi = /*@__PURE__*/ r("$ZodCheckMaxLength", (e, t) => {
	var n;
	E.init(e, t), (n = e._zod.def).when ?? (n.when = ui), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i > t.maximum ? ge(r) : i) <= t.maximum) return;
		let a = _e(r);
		n.issues.push({
			origin: a,
			code: "too_big",
			maximum: t.maximum,
			inclusive: !0,
			input: r,
			inst: e,
			continue: !t.abort
		});
	};
}), _i = /*@__PURE__*/ r("$ZodCheckMinLength", (e, t) => {
	var n;
	E.init(e, t), (n = e._zod.def).when ?? (n.when = ui), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i >= t.minimum && i < t.minimum * 2 ? ge(r) : i) >= t.minimum) return;
		let a = _e(r);
		n.issues.push({
			origin: a,
			code: "too_small",
			minimum: t.minimum,
			inclusive: !0,
			input: r,
			inst: e,
			continue: !t.abort
		});
	};
}), ea = /*@__PURE__*/ r("$ZodCheckLengthEquals", (e, t) => {
	var n;
	E.init(e, t), (n = e._zod.def).when ?? (n.when = ui), e._zod.check = (n) => {
		let r = n.value, i = r.length, a = typeof r == "string" && i >= t.length && i <= t.length * 2 ? ge(r) : i;
		if (a === t.length) return;
		let o = _e(r), s = a > t.length;
		n.issues.push({
			origin: o,
			...s ? {
				code: "too_big",
				maximum: t.length
			} : {
				code: "too_small",
				minimum: t.length
			},
			inclusive: !0,
			exact: !0,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), ta = /*@__PURE__*/ r("$ZodCheckStringFormat", (e, t) => {
	var n, r;
	E.init(e, t), t.pattern ? (n = e._zod).check ?? (n.check = (n) => {
		t.pattern.lastIndex = 0, t.pattern.test(n.value) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: t.format,
			input: n.value,
			...t.pattern ? { pattern: t.pattern.toString() } : {},
			inst: e,
			continue: !t.abort
		});
	}) : (r = e._zod).check ?? (r.check = () => {});
}), na = /*@__PURE__*/ r("$ZodCheckRegex", (e, t) => {
	ta.init(e, t), e._zod.check = (n) => {
		t.pattern.lastIndex = 0, t.pattern.test(n.value) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "regex",
			input: n.value,
			pattern: t.pattern.toString(),
			inst: e,
			continue: !t.abort
		});
	};
}), ra = /*@__PURE__*/ r("$ZodCheckLowerCase", (e, t) => {
	t.pattern ??= ci, ta.init(e, t);
}), ia = /*@__PURE__*/ r("$ZodCheckUpperCase", (e, t) => {
	t.pattern ??= li, ta.init(e, t);
}), aa = /*@__PURE__*/ r("$ZodCheckIncludes", (e, t) => {
	E.init(e, t);
	let n = ie(t.includes);
	t.pattern = new RegExp(typeof t.position == "number" ? `^.{${t.position},}${n}` : n), e._zod.check = (n) => {
		n.value.includes(t.includes, t.position) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "includes",
			includes: t.includes,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), oa = /*@__PURE__*/ r("$ZodCheckStartsWith", (e, t) => {
	E.init(e, t);
	let n = RegExp(`^${ie(t.prefix)}.*`);
	t.pattern ??= n, e._zod.check = (n) => {
		n.value.startsWith(t.prefix) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "starts_with",
			prefix: t.prefix,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), sa = /*@__PURE__*/ r("$ZodCheckEndsWith", (e, t) => {
	E.init(e, t);
	let n = RegExp(`.*${ie(t.suffix)}$`);
	t.pattern ??= n, e._zod.check = (n) => {
		n.value.endsWith(t.suffix) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "ends_with",
			suffix: t.suffix,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), ca = /*@__PURE__*/ r("$ZodCheckOverwrite", (e, t) => {
	E.init(e, t), e._zod.check = (e) => {
		e.value = t.tx(e.value);
	};
}), 
// node_modules/zod/v4/core/doc.js
la = class {
	constructor(e = [], t = {}) {
		this.content = [], this.indent = 0, this.args = e, this.closed = t;
	}
	indented(e) {
		this.indent += 1;
		try {
			e(this);
		} finally {
			--this.indent;
		}
	}
	write(e) {
		if (typeof e == "function") {
			e(this, { execution: "sync" }), e(this, { execution: "async" });
			return;
		}
		let t = e.split("\n").filter((e) => e), n = Math.min(...t.map((e) => e.length - e.trimStart().length)), r = t.map((e) => e.slice(n)).map((e) => " ".repeat(this.indent * 2) + e);
		for (let e of r) this.content.push(e);
	}
	compile() {
		let e = Function, t = this?.content ?? [""];
		return new e(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {
${t.join("\n")}
};`)(...Object.values(this.closed));
	}
}, 
// node_modules/zod/v4/core/versions.js
ua = {
	major: 4,
	minor: 6,
	patch: 7
}, 
// node_modules/zod/v4/core/schemas.js
D = /*@__PURE__*/ r("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = ua;
	let r = e._zod.def.checks, i = e._zod.traits.has("$ZodCheck") ? [e, ...r ?? []] : r?.length ? [...r] : [];
	for (let t of i) for (let n of t._zod.onattach) n(e);
	if (i.length === 0) (n = e._zod).deferred ?? (n.deferred = []), e._zod.deferred?.push(() => {
		e._zod.run = e._zod.parse;
	});
	else {
		let t = (t, n, r) => {
			if (t.memo) return t;
			let i = v(t), a;
			for (let o of n) {
				if (o._zod.def.when) {
					if (de(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new C();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (me(t.issues, n, e), i ||= v(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					me(t.issues, n, e), i ||= v(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (v(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new C();
				return o.then((t) => e._zod.parse(t, a));
			}
			return e._zod.parse(o, a);
		};
		e._zod.run = (r, a) => {
			if (a.skipChecks) return e._zod.parse(r, a);
			if (a.direction === "backward") {
				let t = e._zod.parse({
					value: r.value,
					issues: []
				}, {
					...a,
					skipChecks: !0
				});
				return t instanceof Promise ? t.then((e) => n(e, r, a)) : n(t, r, a);
			}
			let o = e._zod.parse(r, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new C();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return nt(this, "~standard", pa(this));
	},
	set "~standard"(e) {
		x(this, "~standard", e);
	}
}), da = (e, t) => e.issues.length ? { issues: e.issues.map((e) => b(e, t, T())) } : { value: e.value };
async function fa(e, t) {
	let n = { async: !0 };
	return da(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function pa(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return da(r, n);
			} catch {}
			return fa(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var ma = /*@__PURE__*/ r("$ZodString", (e, t) => {
	D.init(e, t), e._zod.pattern = t.pattern ?? ii, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = String(n.value);
		} catch {}
		return typeof n.value == "string" || n.issues.push({
			expected: "string",
			code: "invalid_type",
			input: n.value,
			inst: e
		}), n;
	};
}), O = /*@__PURE__*/ r("$ZodStringFormat", (e, t) => {
	ta.init(e, t), ma.init(e, t);
}), ha = /*@__PURE__*/ r("$ZodGUID", (e, t) => {
	t.pattern ??= sr, O.init(e, t);
}), ga = /*@__PURE__*/ r("$ZodUUID", (e, t) => {
	if (t.version) {
		let e = {
			v1: 1,
			v2: 2,
			v3: 3,
			v4: 4,
			v5: 5,
			v6: 6,
			v7: 7,
			v8: 8
		}[t.version];
		if (e === void 0) throw Error(`Invalid UUID version: "${t.version}"`);
		t.pattern ??= cr(e);
	} else t.pattern ??= cr();
	O.init(e, t);
}), _a = /*@__PURE__*/ r("$ZodEmail", (e, t) => {
	t.pattern ??= lr, O.init(e, t);
});
function eo(e) {
	try {
		return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(e) : (new URL(e), !0);
	} catch {
		return !1;
	}
}
function to(e, t) {
	return !("normalize" in t) && !("hostname" in t) && !("protocol" in t) ? eo(e) || 2 : function(e, t) {
		if (!t.normalize && t.protocol?.source === _r.source && !/^https?:\/\//i.test(e)) return 1;
		try {
			if (typeof URL < "u") {
				let t = URL;
				if (typeof t.parse == "function") return t.parse(e) ?? 2;
			}
			return new URL(e);
		} catch {
			return 2;
		}
	}(e, t);
}
var no = /[\t\n\r]/g;
function ro(e) {
	return e.replace(no, "");
}
function io(e, t) {
	return t.lastIndex = 0, t.test(e.hostname);
}
function ao(e, t) {
	return t.lastIndex = 0, t.test(e.protocol.endsWith(":") ? e.protocol.slice(0, -1) : e.protocol);
}
var oo = /*@__PURE__*/ r("$ZodURL", (e, t) => {
	O.init(e, t), e._zod.check = (n) => {
		try {
			let r = n.value.trim(), i = to(r, t);
			if (i === 1) {
				n.issues.push({
					code: "invalid_format",
					format: "url",
					note: "Invalid URL format",
					input: n.value,
					inst: e,
					continue: !t.abort
				});
				return;
			}
			if (i === 2) {
				n.issues.push({
					code: "invalid_format",
					format: "url",
					input: n.value,
					inst: e,
					continue: !t.abort
				});
				return;
			}
			if (i === !0) {
				n.value = ro(r);
				return;
			}
			t.hostname && !io(i, t.hostname) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: t.hostname.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), t.protocol && !ao(i, t.protocol) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: t.protocol.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), n.value = t.normalize ? i.href : ro(r);
		} catch {
			n.issues.push({
				code: "invalid_format",
				format: "url",
				input: n.value,
				inst: e,
				continue: !t.abort
			});
		}
	};
}), so = /*@__PURE__*/ r("$ZodEmoji", (e, t) => {
	t.pattern ??= new RegExp(ur, "u"), O.init(e, t);
}), co = /*@__PURE__*/ r("$ZodNanoID", (e, t) => {
	if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1)) throw Error(`Invalid nanoid length: ${t.length}`);
	t.pattern ??= t.length === void 0 ? ar : function(e) {
		return RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
	}(t.length), O.init(e, t);
}), lo = /*@__PURE__*/ r("$ZodCUID", (e, t) => {
	t.pattern ??= er, O.init(e, t);
}), uo = /*@__PURE__*/ r("$ZodCUID2", (e, t) => {
	t.pattern ??= tr, O.init(e, t);
}), fo = /*@__PURE__*/ r("$ZodULID", (e, t) => {
	t.pattern ??= nr, O.init(e, t);
}), po = /*@__PURE__*/ r("$ZodXID", (e, t) => {
	t.pattern ??= rr, O.init(e, t);
}), mo = /*@__PURE__*/ r("$ZodKSUID", (e, t) => {
	t.pattern ??= ir, O.init(e, t);
}), ho = /*@__PURE__*/ r("$ZodISODateTime", (e, t) => {
	t.pattern ??= function(e) {
		let t = ["Z"];
		e.offset && t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
		let n = `${ri({
			precision: e.precision,
			seconds: !0
		})}(?:${t.join("|")})`, r = e.local ? `${n}|${ri({ precision: e.precision })}` : n;
		return RegExp(`^${ti}T(?:${r})$`);
	}(t), O.init(e, t);
}), go = /*@__PURE__*/ r("$ZodISODate", (e, t) => {
	t.pattern ??= ni, O.init(e, t);
}), _o = /*@__PURE__*/ r("$ZodISOTime", (e, t) => {
	t.pattern ??= function(e) {
		return RegExp(`^${ri(e)}$`);
	}(t), O.init(e, t);
}), es = /*@__PURE__*/ r("$ZodISODuration", (e, t) => {
	t.pattern ??= or, O.init(e, t);
}), ts = /*@__PURE__*/ r("$ZodIPv4", (e, t) => {
	t.pattern ??= dr, O.init(e, t);
}), ns = /^[0-9a-fA-F:.]+$/;
function rs(e) {
	return ns.test(e) ? eo(`http://[${e}]`) : !1;
}
var is = /*@__PURE__*/ r("$ZodIPv6", (e, t) => {
	t.pattern ??= fr, O.init(e, t), e._zod.check = (n) => {
		rs(n.value) || n.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), as = /*@__PURE__*/ r("$ZodCIDRv4", (e, t) => {
	t.pattern ??= pr, O.init(e, t);
}), os = /*@__PURE__*/ r("$ZodCIDRv6", (e, t) => {
	t.pattern ??= mr, O.init(e, t), e._zod.check = (n) => {
		(function(e) {
			let t = e.split("/");
			if (t.length !== 2) return !1;
			let [n, r] = t;
			if (!r) return !1;
			let i = Number(r);
			return `${i}` !== r || i < 0 || i > 128 ? !1 : rs(n);
		})(n.value) || n.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
});
function ss(e) {
	if (e === "") return !0;
	if (/\s/.test(e) || e.length % 4 != 0) return !1;
	try {
		return atob(e), !0;
	} catch {
		return !1;
	}
}
var cs = /^[0-9a-zA-Z+/]*={0,2}$/, ls = /*@__PURE__*/ r("$ZodBase64", (e, t) => {
	t.pattern ??= cs, O.init(e, t), e._zod.check = (n) => {
		ss(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), us = /^[A-Za-z0-9_-]*$/, ds = /*@__PURE__*/ r("$ZodBase64URL", (e, t) => {
	t.pattern ??= us, O.init(e, t), e._zod.check = (n) => {
		(function(e) {
			if (!us.test(e)) return !1;
			let t = e.replace(/[-_]/g, (e) => e === "-" ? "+" : "/");
			return ss(t.padEnd(Math.ceil(t.length / 4) * 4, "="));
		})(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), fs = /*@__PURE__*/ r("$ZodE164", (e, t) => {
	t.pattern ??= ei, O.init(e, t);
});
function ps(e, t = null) {
	try {
		let n = e.split(".");
		if (n.length !== 3) return !1;
		let [r] = n;
		if (!r) return !1;
		let i = JSON.parse(atob(r));
		return !("typ" in i && i?.typ !== "JWT" || !i.alg || t && (!("alg" in i) || i.alg !== t));
	} catch {
		return !1;
	}
}
var ms = /*@__PURE__*/ r("$ZodJWT", (e, t) => {
	O.init(e, t), e._zod.check = (n) => {
		ps(n.value, t.alg) || n.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), hs = /*@__PURE__*/ r("$ZodNumber", (e, t) => {
	D.init(e, t), e._zod.pattern = oi, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = Number(n.value);
		} catch {}
		let i = n.value;
		if (typeof i == "number" && !Number.isNaN(i) && Number.isFinite(i)) return n;
		let a = typeof i == "number" ? Number.isNaN(i) ? "NaN" : Number.isFinite(i) ? void 0 : String(i) : void 0;
		return n.issues.push({
			expected: "number",
			code: "invalid_type",
			input: i,
			inst: e,
			...a ? { received: a } : {}
		}), n;
	};
}), gs = /*@__PURE__*/ r("$ZodNumberFormat", (e, t) => {
	hi.init(e, t), hs.init(e, t);
}), _s = /*@__PURE__*/ r("$ZodBoolean", (e, t) => {
	D.init(e, t), e._zod.pattern = si, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = !!n.value;
		} catch {}
		let i = n.value;
		return typeof i == "boolean" || n.issues.push({
			expected: "boolean",
			code: "invalid_type",
			input: i,
			inst: e
		}), n;
	};
}), ec = /*@__PURE__*/ r("$ZodUnknown", (e, t) => {
	D.init(e, t), e._zod.parse = (e) => e;
}), tc = /*@__PURE__*/ r("$ZodNever", (e, t) => {
	D.init(e, t), e._zod.parse = (t, n) => (t.issues.push({
		expected: "never",
		code: "invalid_type",
		input: t.value,
		inst: e
	}), t);
}), nc = (e) => Array.isArray(e) ? e.length : -1;
function rc(e, t, n) {
	e.issues.length && t.issues.push(...y(n, e.issues)), t.value[n] = e.value;
}
var ic = /*@__PURE__*/ r("$ZodArray", (e, t) => {
	D.init(e, t);
	let n = w.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!Array.isArray(a)) return r.issues.push({
			expected: "array",
			code: "invalid_type",
			input: a,
			inst: e
		}), r;
		r.value = n ? n.alloc(e, r, Array(a.length), i) : Array(a.length);
		let o = [], s = i?.abortEarly;
		for (let e = 0; e < a.length; e++) {
			let n = a[e], c = t.element._zod.run({
				value: n,
				issues: []
			}, i);
			if (c instanceof Promise) o.push(c.then((t) => rc(t, r, e)));
			else if (rc(c, r, e), s && c.issues.length !== 0 && v(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, function(e, t) {
		let n = pe(e._zod.def.checks);
		if (!n.length) return;
		let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
		e._zod.parse = (n, a) => {
			let o = t(n.value);
			if (o > r && !a?.skipChecks && a?.direction !== "backward") {
				for (let [t, r] of pe(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
					let t = n.issues.length;
					return r._zod.check(n), n.issues[t].continue = !1, me(n.issues, t, e), n;
				}
			}
			return i(n, a);
		};
	}(e, nc);
});
function ac(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...y(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var oc = [];
function sc(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : oc, i = r.length ? [...t, ...r] : t;
	for (let t of i) if (!e.shape?.[t]?._zod?.traits?.has("$ZodType")) throw Error(`Invalid element at key "${String(t)}": expected a Zod schema`);
	let a = function(e) {
		return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
	}(e.shape);
	return {
		...e,
		allKeys: i,
		symbolKeys: r,
		keySet: new Set(t),
		numKeys: t.length,
		optionalKeys: new Set(a)
	};
}
function cc(e, t, n, r, i, a, o) {
	let s = [], c = i.keySet, l = i.catchall._zod, u = l.def.type, d = l.optin, f = l.optout, p = 0;
	for (let i in t) {
		if (o && n.issues.length !== p) {
			if (v(n, p)) break;
			p = n.issues.length;
		}
		if (c.has(i)) continue;
		if (i === "__proto__") {
			u === "never" && s.push(i);
			continue;
		}
		if (u === "never") {
			s.push(i);
			continue;
		}
		let a = l.run({
			value: t[i],
			issues: []
		}, r);
		a instanceof Promise ? e.push(a.then((e) => ac(e, n, i, t, d, f))) : ac(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var lc = /*@__PURE__*/ r("$ZodObject", (e, t) => {
	D.init(e, t);
	let n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
	if (r) {
		let e = () => {
			let n = { ...r };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = r, Object.defineProperty(t, "shape", { get: e });
	}
	let a = i(() => sc(t));
	S(e, "propValues", (e) => {
		let t = e.def.shape, n = {};
		for (let e in t) {
			let r = t[e]._zod;
			if (r.values) {
				Object.prototype.hasOwnProperty.call(n, e) || o(n, e, /* @__PURE__ */ new Set());
				for (let t of r.values) n[e].add(t);
				r.optin !== void 0 && n[e].add(void 0);
			}
		}
		return n;
	});
	let s = h, c = t.catchall, l, u = w.memoizer;
	u?.attach(e), e._zod.parse = (t, n) => {
		l ??= a.value;
		let r = t.value;
		if (!s(r)) return t.issues.push({
			expected: "object",
			code: "invalid_type",
			input: r,
			inst: e
		}), t;
		t.value = u ? u.alloc(e, t, {}, n) : {};
		let i = [], o = l.shape, d = n?.abortEarly, f = t.issues.length;
		for (let e of l.allKeys) {
			if (d && t.issues.length !== f) {
				if (v(t, f)) break;
				f = t.issues.length;
			}
			if (e === "__proto__") continue;
			let a = o[e], s = a._zod.optin, c = a._zod.optout, l = a._zod.run({
				value: r[e],
				issues: []
			}, n);
			l instanceof Promise ? i.push(l.then((n) => ac(n, t, e, r, s, c))) : ac(l, t, e, r, s, c);
		}
		return c ? cc(i, r, t, n, a.value, e, d === !0) : i.length ? Promise.all(i).then(() => t) : t;
	};
}), uc = /*@__PURE__*/ r("$ZodObjectJIT", (e, t) => {
	lc.init(e, t);
	let n = e._zod.parse, r = i(() => sc(t)), a = w.memoizer, o = (t) => {
		let n = r.value, i = n.symbolKeys, o = new la(["payload", "ctx"], {
			shape: t,
			inst: e,
			memo: a,
			syms: i
		}), s = (e) => `shape[${e}]._zod.run({ value: input[${e}], issues: [] }, ctx)`, c = (e, t) => `
          let ${e}_ab = false;
          for (let i = 0; i < ${e}.issues.length; i++) {
            const iss = ${e}.issues[i];
            iss.path = iss.path ? [${t}, ...iss.path] : [${t}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${e}_ab = true;
          }
          if (${e}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
		o.write("const input = payload.value;");
		let l = Object.create(null), u = 0;
		for (let e of n.allKeys) l[e] = `key_${u++}`;
		o.write(a ? "const newResult = memo.alloc(inst, payload, {}, ctx);" : "const newResult = {};");
		for (let e of n.allKeys) {
			if (e === "__proto__") continue;
			let n = l[e], r = typeof e == "symbol" ? `syms[${i.indexOf(e)}]` : p(e), a = `${r} in input`, u = t[e], d = u?._zod?.optin, f = d !== void 0, m = u?._zod?.optout === "optional";
			if (o.write(`const ${n} = ${s(r)};`), f && m) {
				let e = d === "optional" ? `${n}_present` : `${n}.value !== undefined || ${n}_present`;
				o.write(`
        const ${n}_present = ${a};
        if (!${n}.issues.length || ${n}_present) {
          if (${n}.issues.length) {${c(n, r)}
          }

          if (${e}) {
            newResult[${r}] = ${n}.value;
          }
        }

      `);
			} else f ? (o.write(`
        if (${n}.issues.length) {${c(n, r)}
        }
      `), d === "defaulted" ? o.write(`newResult[${r}] = ${n}.value;`) : o.write(`
        if (${n}.value !== undefined || ${a}) {
          newResult[${r}] = ${n}.value;
        }
      `)) : o.write(`
        const ${n}_present = ${a};
        if (${n}.issues.length) {${c(n, r)}
        }
        if (!${n}_present && !${n}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${r}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${n}_present) {
          newResult[${r}] = ${n}.value;
        }

      `);
		}
		return o.write("payload.value = newResult;"), o.write("return payload;"), o.compile();
	}, s, c = h, l = !w.jitless, u = l && ee.value, d = t.catchall, f;
	e._zod.parse = (i, a) => {
		f ??= r.value;
		let p = i.value;
		return c(p) ? l && u && a?.async === !1 && a.jitless !== !0 ? (s ||= o(t.shape), i = s(i, a), d ? cc([], p, i, a, f, e, a?.abortEarly === !0) : i) : n(i, a) : (i.issues.push({
			expected: "object",
			code: "invalid_type",
			input: p,
			inst: e
		}), i);
	};
});
function dc(e, t, n, r) {
	for (let n of e) if (n.issues.length === 0) return t.value = n.value, t;
	let i = e.filter((e) => !v(e));
	return i.length === 1 ? (t.value = i[0].value, i[0]) : (t.issues.push({
		code: "invalid_union",
		input: t.value,
		inst: n,
		errors: e.map((e) => e.issues.map((e) => b(e, r, T())))
	}), t);
}
var fc = /*@__PURE__*/ r("$ZodUnion", (e, t) => {
	D.init(e, t), S(e, "optin", (e) => e.def.options.some((e) => e._zod.optin === "defaulted") ? "defaulted" : e.def.options.some((e) => e._zod.optin !== void 0) ? "optional" : void 0), S(e, "optout", (e) => e.def.options.some((e) => e._zod.optout === "optional") ? "optional" : void 0), S(e, "values", (e) => {
		if (e.def.options.every((e) => e._zod.values)) return new Set(e.def.options.flatMap((e) => Array.from(e._zod.values)));
	}), S(e, "pattern", (e) => {
		if (e.def.options.every((e) => e._zod.pattern)) {
			let t = e.def.options.map((e) => e._zod.pattern);
			return RegExp(`^(${t.map((e) => a(e.source)).join("|")})$`);
		}
	});
	let n = t.options.length === 1 ? t.options[0]._zod.run : null;
	e._zod.parse = (r, i) => {
		if (n) return n(r, i);
		let a = !1, o = [];
		for (let e of t.options) {
			let t = e._zod.run({
				value: r.value,
				issues: []
			}, i);
			if (t instanceof Promise) o.push(t), a = !0;
			else {
				if (t.issues.length === 0) return t;
				o.push(t);
			}
		}
		return a ? Promise.all(o).then((t) => dc(t, r, e, i)) : dc(o, r, e, i);
	};
}), pc = /*@__PURE__*/ r("$ZodIntersection", (e, t) => {
	D.init(e, t), e._zod.parse = (e, n) => {
		let r = e.value, i = t.left._zod.run({
			value: r,
			issues: []
		}, n), a = t.right._zod.run({
			value: r,
			issues: []
		}, n);
		return i instanceof Promise || a instanceof Promise ? Promise.all([i, a]).then(([t, n]) => hc(e, t, n)) : hc(e, i, a);
	};
});
function mc(e, t) {
	if (e === t || e instanceof Date && t instanceof Date && +e == +t) return {
		valid: !0,
		data: e
	};
	if (te(e) && te(t)) {
		let n = Object.keys(t), r = Object.keys(e).filter((e) => n.indexOf(e) !== -1), i = {
			...e,
			...t
		};
		Object.prototype.hasOwnProperty.call(i, "__proto__") && delete i.__proto__;
		for (let n of r) {
			if (n === "__proto__") continue;
			let r = mc(e[n], t[n]);
			if (!r.valid) return {
				valid: !1,
				mergeErrorPath: [n, ...r.mergeErrorPath]
			};
			i[n] = r.data;
		}
		return {
			valid: !0,
			data: i
		};
	}
	if (Array.isArray(e) && Array.isArray(t)) {
		if (e.length !== t.length) return {
			valid: !1,
			mergeErrorPath: []
		};
		let n = [];
		for (let r = 0; r < e.length; r++) {
			let i = mc(e[r], t[r]);
			if (!i.valid) return {
				valid: !1,
				mergeErrorPath: [r, ...i.mergeErrorPath]
			};
			n.push(i.data);
		}
		return {
			valid: !0,
			data: n
		};
	}
	return {
		valid: !1,
		mergeErrorPath: []
	};
}
function hc(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i, a = /* @__PURE__ */ new Map(), o = (e, t) => {
		let n;
		if (e.code === "unrecognized_keys" && !e.path?.length) i ??= e, n = e.keys;
		else if (e.code === "invalid_key" && e.origin === "record" && e.path?.length === 1) {
			let t = String(e.path[0]);
			a.has(t) || a.set(t, e), n = [t];
		} else return !1;
		for (let e of n) r.has(e) || r.set(e, {}), r.get(e)[t] = !0;
		return !0;
	};
	for (let n of t.issues) o(n, "l") || e.issues.push(n);
	for (let t of n.issues) o(t, "r") || e.issues.push(t);
	let s = [...r].filter(([, e]) => e.l && e.r).map(([e]) => e);
	if (s.length) {
		let t = i ? s.filter((e) => i.keys.includes(e)) : [];
		t.length && e.issues.push({
			...i,
			keys: t
		});
		for (let n of s) !t.includes(n) && a.has(n) && e.issues.push(a.get(n));
	}
	let c = mc(t.value, n.value);
	if (!c.valid) {
		if (v(e)) return e;
		throw Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
	}
	return e.value = c.data, e;
}
var gc = /*@__PURE__*/ r("$ZodTuple", (e, t) => {
	D.init(e, t);
	let n = t.items, r = w.memoizer;
	r?.attach(e), e._zod.parse = (i, a) => {
		let o = i.value;
		if (!Array.isArray(o)) return i.issues.push({
			input: o,
			inst: e,
			expected: "tuple",
			code: "invalid_type"
		}), i;
		i.value = r ? r.alloc(e, i, [], a) : [];
		let s = [], c = _c(n, "optin"), l = _c(n, "optout");
		if (!t.rest) {
			if (o.length < c) return i.issues.push({
				code: "too_small",
				minimum: c,
				inclusive: !0,
				input: o,
				inst: e,
				origin: "array"
			}), i;
			o.length > n.length && i.issues.push({
				code: "too_big",
				maximum: n.length,
				inclusive: !0,
				input: o,
				inst: e,
				origin: "array"
			});
		}
		let u = Array(n.length), d = t.rest ? a?.abortEarly : void 0, f = !1;
		for (let e = 0; e < n.length; e++) {
			let t = n[e]._zod.run({
				value: o[e],
				issues: []
			}, a);
			t instanceof Promise ? s.push(t.then((t) => {
				u[e] = t;
			})) : (u[e] = t, d && !f && t.issues.length && (f = v(t)));
		}
		if (t.rest && !f) {
			let e = n.length - 1, r = o.slice(n.length), c = i.issues.length;
			for (let n of r) {
				if (d && i.issues.length !== c) {
					if (v(i, c)) break;
					c = i.issues.length;
				}
				e++;
				let r = t.rest._zod.run({
					value: n,
					issues: []
				}, a);
				r instanceof Promise ? s.push(r.then((t) => el(t, i, e))) : el(r, i, e);
			}
		}
		return s.length ? Promise.all(s).then(() => tl(u, i, n, o, l)) : tl(u, i, n, o, l);
	};
});
function _c(e, t) {
	for (let n = e.length - 1; n >= 0; n--) if (!(t === "optin" ? e[n]._zod.optin !== void 0 : e[n]._zod.optout === "optional")) return n + 1;
	return 0;
}
function el(e, t, n) {
	e.issues.length && t.issues.push(...y(n, e.issues)), t.value[n] = e.value;
}
function tl(e, t, n, r, i) {
	for (let a = 0; a < n.length; a++) {
		let o = e[a], s = a < r.length;
		if (!s && a >= i && n[a]._zod.optin === "optional") {
			t.value.length = a;
			break;
		}
		if (o.issues.length) {
			if (!s && a >= i) {
				t.value.length = a;
				break;
			}
			t.issues.push(...y(a, o.issues));
		}
		t.value[a] = o.value;
	}
	for (let e = t.value.length - 1; e >= r.length && n[e]._zod.optout === "optional" && t.value[e] === void 0; e--) t.value.length = e;
	return t;
}
var nl = /*@__PURE__*/ r("$ZodRecord", (e, t) => {
	D.init(e, t);
	let n = w.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!te(a)) return r.issues.push({
			expected: "record",
			code: "invalid_type",
			input: a,
			inst: e
		}), r;
		let o = [], s = t.keyType._zod.values;
		if (s && !t.partial) {
			r.value = n ? n.alloc(e, r, {}, i) : {};
			let c = /* @__PURE__ */ new Set(), l;
			for (let n of s) if (typeof n == "string" || typeof n == "number" || typeof n == "symbol") {
				if (c.add(typeof n == "number" ? n.toString() : n), n === "__proto__") continue;
				let s = t.keyType._zod.run({
					value: n,
					issues: []
				}, i);
				if (s instanceof Promise) throw Error("Async schemas not supported in object keys currently");
				if (s.issues.length) {
					r.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: s.issues.map((e) => b(e, i, T())),
						input: n,
						path: [n],
						inst: e
					});
					continue;
				}
				let l = s.value;
				if (l === "__proto__") continue;
				let u = t.valueType._zod.run({
					value: a[n],
					issues: []
				}, i);
				u instanceof Promise ? o.push(u.then((e) => {
					e.issues.length && r.issues.push(...y(n, e.issues)), r.value[l] = e.value;
				})) : (u.issues.length && r.issues.push(...y(n, u.issues)), r.value[l] = u.value);
			}
			for (let e in a) if (!c.has(e)) {
				if (t.mode === "loose") {
					if (e === "__proto__") continue;
					r.value[e] = a[e];
				} else (l ??= []).push(e);
			}
			l && l.length > 0 && r.issues.push({
				code: "unrecognized_keys",
				input: a,
				inst: e,
				keys: l,
				continue: !0
			});
		} else {
			r.value = n ? n.alloc(e, r, {}, i) : {};
			let c;
			for (let n of Reflect.ownKeys(a)) {
				if (n === "__proto__" || !Object.prototype.propertyIsEnumerable.call(a, n)) continue;
				let l = t.keyType._zod.run({
					value: n,
					issues: []
				}, i);
				if (l instanceof Promise) throw Error("Async schemas not supported in object keys currently");
				if (typeof n == "string" && oi.test(n) && l.issues.length) {
					let e = t.keyType._zod.run({
						value: Number(n),
						issues: []
					}, i);
					if (e instanceof Promise) throw Error("Async schemas not supported in object keys currently");
					e.issues.length === 0 && (l = e);
				}
				if (l.issues.length) {
					t.mode === "loose" ? r.value[n] = a[n] : s ? (c ??= []).push(n) : r.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: l.issues.map((e) => b(e, i, T())),
						input: n,
						path: [n],
						inst: e
					});
					continue;
				}
				let u = l.value;
				if (u === "__proto__") continue;
				let d = t.valueType._zod.run({
					value: a[n],
					issues: []
				}, i);
				d instanceof Promise ? o.push(d.then((e) => {
					e.issues.length && r.issues.push(...y(n, e.issues)), r.value[u] = e.value;
				})) : (d.issues.length && r.issues.push(...y(n, d.issues)), r.value[u] = d.value);
			}
			c && c.length > 0 && r.issues.push({
				code: "unrecognized_keys",
				input: a,
				inst: e,
				keys: c,
				continue: !0
			});
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	};
}), rl = /*@__PURE__*/ r("$ZodEnum", (e, t) => {
	D.init(e, t);
	let n = se(t.entries), r = new Set(n);
	e._zod.values = r, S(e, "pattern", (e) => {
		let t = se(e.def.entries).filter((e) => re.has(typeof e));
		return RegExp(t.length ? `^(${t.map((e) => ie(e.toString())).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (t, i) => {
		let a = t.value;
		return r.has(a) || t.issues.push({
			code: "invalid_value",
			values: n,
			input: a,
			inst: e
		}), t;
	};
}), il = /*@__PURE__*/ r("$ZodLiteral", (e, t) => {
	D.init(e, t);
	let n = new Set(t.values);
	e._zod.values = n, S(e, "pattern", (e) => {
		let t = e.def.values;
		return RegExp(t.length ? `^(${t.map((e) => typeof e == "string" ? ie(e) : e ? ie(e.toString()) : String(e)).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (r, i) => {
		let a = r.value;
		return n.has(a) || r.issues.push({
			code: "invalid_value",
			values: t.values,
			input: a,
			inst: e
		}), r;
	};
}), al = /*@__PURE__*/ r("$ZodTransform", (e, t) => {
	D.init(e, t), e._zod.optin = "optional", w.memoizer?.guard(e), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new pt(e.constructor.name);
		let i = t.transform(n.value, n);
		if (r.async) return (i instanceof Promise ? i : Promise.resolve(i)).then((e) => (n.value = e, n));
		if (i instanceof Promise) throw new C();
		return n.value = i, n;
	};
});
function ol(e, t) {
	return e.value = t.issues.length ? void 0 : t.value, e;
}
var sl = /*@__PURE__*/ r("$ZodOptional", (e, t) => {
	D.init(e, t), S(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", S(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? /* @__PURE__ */ new Set([...t, void 0]) : void 0;
	}), S(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${a(t.source)})?$`) : void 0;
	}), e._zod.parse = (e, n) => {
		if (e.value === void 0) {
			if (t.innerType._zod.optin !== "defaulted") return e;
			let r = t.innerType._zod.run({
				value: e.value,
				issues: []
			}, n);
			return r instanceof Promise ? r.then((t) => ol(e, t)) : ol(e, r);
		}
		return t.innerType._zod.run(e, n);
	};
}), cl = /*@__PURE__*/ r("$ZodExactOptional", (e, t) => {
	sl.init(e, t), S(e, "values", (e) => e.def.innerType._zod.values), S(e, "pattern", (e) => e.def.innerType._zod.pattern), e._zod.parse = (e, n) => t.innerType._zod.run(e, n);
}), ll = /*@__PURE__*/ r("$ZodNullable", (e, t) => {
	D.init(e, t), S(e, "optin", (e) => e.def.innerType._zod.optin), S(e, "optout", (e) => e.def.innerType._zod.optout), S(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${a(t.source)}|null)$`) : void 0;
	}), S(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
}), ul = /*@__PURE__*/ r("$ZodDefault", (e, t) => {
	D.init(e, t), e._zod.optin = "defaulted", S(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		if (e.value === void 0) return e.value = t.defaultValue, e;
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => dl(e, t)) : dl(r, t);
	};
});
function dl(e, t) {
	return e.value === void 0 && (e.value = t.defaultValue), e;
}
var fl = /*@__PURE__*/ r("$ZodPrefault", (e, t) => {
	D.init(e, t), e._zod.optin = "defaulted", S(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => (n.direction === "backward" || e.value === void 0 && (e.value = t.defaultValue), t.innerType._zod.run(e, n));
}), pl = /*@__PURE__*/ r("$ZodNonOptional", (e, t) => {
	D.init(e, t), S(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? new Set([...t].filter((e) => e !== void 0)) : void 0;
	}), e._zod.parse = (n, r) => {
		let i = t.innerType._zod.run(n, r);
		return i instanceof Promise ? i.then((t) => ml(t, e)) : ml(i, e);
	};
});
function ml(e, t) {
	return !e.issues.length && e.value === void 0 && e.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: e.value,
		inst: t
	}), e;
}
function hl(e, t, n, r) {
	return t.issues.length ? e.value = n.catchValue({
		...t,
		value: e.value,
		error: { issues: t.issues.map((e) => b(e, r, T())) },
		input: e.value
	}) : (e.value = t.value, t.memo && (e.memo = !0)), e;
}
var gl = /*@__PURE__*/ r("$ZodCatch", (e, t) => {
	D.init(e, t), S(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), S(e, "optout", (e) => e.def.innerType._zod.optout), S(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run({
			value: e.value,
			issues: []
		}, n);
		return r instanceof Promise ? r.then((r) => hl(e, r, t, n)) : hl(e, r, t, n);
	};
}), _l = /*@__PURE__*/ r("$ZodPipe", (e, t) => {
	D.init(e, t), S(e, "values", (e) => e.def.in._zod.values), S(e, "optin", (e) => e.def.in._zod.optin), S(e, "optout", (e) => e.def.out._zod.optout), S(e, "propValues", (e) => e.def.in._zod.propValues), e._zod.parse = (e, n) => {
		if (n.direction === "backward") {
			let r = t.out._zod.run(e, n);
			return r instanceof Promise ? r.then((e) => eu(e, t.in, n)) : eu(r, t.in, n);
		}
		let r = t.in._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => eu(e, t.out, n)) : eu(r, t.out, n);
	};
});
function eu(e, t, n) {
	return e.issues.some((e) => e.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({
		value: e.value,
		issues: e.issues
	}, n);
}
var tu = /*@__PURE__*/ r("$ZodPreprocess", (e, t) => {
	_l.init(e, t);
}), nu = /*@__PURE__*/ r("$ZodReadonly", (e, t) => {
	D.init(e, t), S(e, "propValues", (e) => e.def.innerType._zod.propValues), S(e, "values", (e) => e.def.innerType._zod.values), S(e, "optin", (e) => e.def.innerType?._zod?.optin), S(e, "optout", (e) => e.def.innerType?._zod?.optout), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then(ru) : ru(r);
	};
});
function ru(e) {
	return e.memo || (e.value = Object.freeze(e.value)), e;
}
var iu = /*@__PURE__*/ r("$ZodCustom", (e, t) => {
	E.init(e, t), D.init(e, t), e._zod.parse = (e, t) => e, e._zod.check = (n) => {
		let r = n.value, i = t.fn(r);
		if (i instanceof Promise) return i.then((t) => au(t, n, r, e));
		au(i, n, r, e);
	};
});
function au(e, t, n, r) {
	if (!e) {
		let e = {
			code: "custom",
			input: n,
			inst: r,
			path: [...r._zod.def.path ?? []],
			continue: !r._zod.def.abort
		};
		r._zod.def.params && (e.params = r._zod.def.params), t.issues.push(tt(e));
	}
}
// node_modules/zod/v4/core/memoizer.js
var ou = class extends Error {
	constructor() {
		super("Cannot parse a reference cycle that closes through a transform"), this.name = "ZodCyclicError";
	}
}, su = "~memo", cu = [];
function lu(e) {
	return typeof e == "object" && !!e;
}
function uu(e) {
	return e.map((e) => e.path ? {
		...e,
		path: e.path.slice()
	} : { ...e });
}
var du = /*@__PURE__*/ new WeakMap(), fu = 0, pu = 1, mu = 2;
function hu(e, t, n) {
	let r = du.get(e);
	if (r !== void 0) return r ? mu : fu;
	if (t.has(e)) return mu;
	t.add(e);
	let i = fu, a = (e) => {
		if (i !== mu && e?._zod) {
			let r = hu(e, t, n);
			r > i && (i = r);
		}
	}, o = (e, r) => {
		let i = fu;
		for (let a of Reflect.ownKeys(e)) {
			let o = Object.getOwnPropertyDescriptor(e, a);
			if (r && !o.enumerable) continue;
			let s = o.get ? pu : o.value?._zod ? hu(o.value, t, n) : fu;
			s > i && (i = s);
		}
		return i;
	}, c = (e) => {
		e > i && (i = e);
	}, l = e._zod.def;
	switch (l.type) {
		case "object": {
			let e = s(l);
			c(e ? o(e, !0) : pu), a(l.catchall);
			break;
		}
		case "array":
			a(l.element);
			break;
		case "tuple":
			for (let e of l.items) a(e);
			a(l.rest);
			break;
		case "record":
		case "map":
			a(l.keyType), a(l.valueType);
			break;
		case "set":
			a(l.valueType);
			break;
		case "union":
			for (let e of l.options) a(e);
			break;
		case "intersection":
			a(l.left), a(l.right);
			break;
		case "optional":
		case "nullable":
		case "default":
		case "prefault":
		case "catch":
		case "readonly":
		case "nonoptional":
		case "promise":
		case "success":
			a(l.innerType);
			break;
		case "pipe":
			a(l.in), a(l.out);
			break;
		case "function":
			a(l.input), a(l.output);
			break;
		case "lazy": {
			let r = l._cachedInner ?? (n ? e._zod.innerType : void 0);
			c(r ? hu(r, t, !1) : pu);
			break;
		}
		case "template_literal":
		case "string":
		case "number":
		case "int":
		case "boolean":
		case "bigint":
		case "symbol":
		case "undefined":
		case "null":
		case "void":
		case "never":
		case "any":
		case "unknown":
		case "date":
		case "nan":
		case "enum":
		case "literal":
		case "file":
		case "transform":
		case "custom": break;
		default: for (let e in l) {
			let t = Object.getOwnPropertyDescriptor(l, e);
			if (!t || t.get) continue;
			let n = t.value;
			if (n && typeof n == "object") {
				if (n._zod) a(n);
				else if (Array.isArray(n)) for (let e of n) a(e);
			}
		}
	}
	return t.delete(e), function(e, t) {
		return t !== pu && du.set(e, t === mu), t;
	}(e, i);
}
var gu, _u = [], ed = {
	alloc(e, t, n) {
		let r = gu;
		if (!r) return n;
		gu = void 0;
		let i = {
			value: n,
			issues: null
		};
		return r.set(t.value, i), _u.push(i), n;
	},
	guard(e) {
		var t;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, n = (e, n) => {
				if (n.direction !== "backward" && function(e, t) {
					let n = e[su]?.backEdges;
					return n !== void 0 && lu(t) && n.has(t);
				}(n, e.value)) throw new ou();
				return t(e, n);
			};
			e._zod.parse = n, e._zod.run === t && (e._zod.run = n);
		});
	},
	attach(e) {
		var t;
		let n, r = !1, i, a;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, o = (s, c) => {
				if (n === void 0) {
					let i = hu(e, /* @__PURE__ */ new Set(), !1);
					if (i === fu) return e._zod.parse = t, e._zod.run === o && (e._zod.run = t), t(s, c);
					i === mu || r ? n = !0 : r = !0;
				}
				let l = s.value;
				if (!lu(l)) return t(s, c);
				let u = c[su], d;
				u || (u = {
					buckets: /* @__PURE__ */ new WeakMap(),
					backEdges: void 0
				}, c[su] = u), i === c ? d = a : (d = function(e, t) {
					let n = e.buckets.get(t);
					return n || (n = /* @__PURE__ */ new WeakMap(), e.buckets.set(t, n)), n;
				}(u, e), i = c, a = d);
				let f = d.get(l);
				if (f) return s.value = f.value, f.issues ? f.issues.length && s.issues.push(...uu(f.issues)) : (s.memo = !0, u.backEdges ?? (u.backEdges = /* @__PURE__ */ new WeakSet()), u.backEdges.add(f.value)), s;
				gu = d;
				let p = _u.length, m = t(s, c);
				gu = void 0;
				let h = _u.length > p ? _u.pop() : void 0;
				return m instanceof Promise ? m.then((e) => (h && (h.issues = e.issues.length ? uu(e.issues) : cu), e)) : (h && (h.issues = m.issues.length ? uu(m.issues) : cu), m);
			};
			e._zod.parse = o, e._zod.run === t && (e._zod.run = o);
		});
	}
}, 
// node_modules/zod/v4/locales/en.js
td = () => {
	let e = {
		string: {
			unit: "characters",
			verb: "to have"
		},
		file: {
			unit: "bytes",
			verb: "to have"
		},
		array: {
			unit: "items",
			verb: "to have"
		},
		set: {
			unit: "items",
			verb: "to have"
		},
		map: {
			unit: "entries",
			verb: "to have"
		}
	};
	function t(t) {
		return e[t] ?? null;
	}
	let n = {
		regex: "input",
		email: "email address",
		url: "URL",
		emoji: "emoji",
		uuid: "UUID",
		uuidv4: "UUIDv4",
		uuidv6: "UUIDv6",
		nanoid: "nanoid",
		guid: "GUID",
		cuid: "cuid",
		cuid2: "cuid2",
		ulid: "ULID",
		xid: "XID",
		ksuid: "KSUID",
		datetime: "ISO datetime",
		date: "ISO date",
		time: "ISO time",
		duration: "ISO duration",
		ipv4: "IPv4 address",
		ipv6: "IPv6 address",
		mac: "MAC address",
		cidrv4: "IPv4 range",
		cidrv6: "IPv6 range",
		base64: "base64-encoded string",
		base64url: "base64url-encoded string",
		json_string: "JSON string",
		e164: "E.164 number",
		currency_code: "currency code",
		credit_card: "credit card number",
		iban: "IBAN",
		jwt: "JWT",
		template_literal: "input"
	}, r = { nan: "NaN" };
	function i(e, t) {
		return e === "number" && typeof t == "number" && !Number.isFinite(t) ? String(t) : r[e] ?? e;
	}
	return (e) => {
		switch (e.code) {
			case "invalid_type": return `Invalid input: expected ${i(e.expected)}, received ${i(et(e.input), e.input)}`;
			case "invalid_value": return e.values.length === 1 ? `Invalid input: expected ${ae(e.values[0])}` : `Invalid option: expected one of ${rt(e.values, "|")}`;
			case "too_big": {
				let n = e.exact ? "exactly " : e.inclusive ? "<=" : "<", r = t(e.origin);
				return r ? `Too big: expected ${e.origin ?? "value"} to have ${n}${e.maximum.toString()} ${r.unit ?? "elements"}` : `Too big: expected ${e.origin ?? "value"} to be ${n}${e.maximum.toString()}`;
			}
			case "too_small": {
				let n = e.exact ? "exactly " : e.inclusive ? ">=" : ">", r = t(e.origin);
				return r ? `Too small: expected ${e.origin} to have ${n}${e.minimum.toString()} ${r.unit}` : `Too small: expected ${e.origin} to be ${n}${e.minimum.toString()}`;
			}
			case "invalid_format": return e.format === "starts_with" ? `Invalid string: must start with "${e.prefix}"` : e.format === "ends_with" ? `Invalid string: must end with "${e.suffix}"` : e.format === "includes" ? `Invalid string: must include "${e.includes}"` : e.format === "regex" ? `Invalid string: must match pattern ${e.pattern}` : `Invalid ${n[e.format] ?? e.format}`;
			case "not_multiple_of": return `Invalid number: must be a multiple of ${e.divisor}`;
			case "unrecognized_keys": return `Unrecognized key${e.keys.length > 1 ? "s" : ""}: ${rt(e.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${e.origin}`;
			case "invalid_union": return e.options && Array.isArray(e.options) && e.options.length > 0 ? `Invalid discriminator value. Expected ${e.options.map((e) => `'${e}'`).join(" | ")}` : e.inclusive === !1 ? "Invalid input: more than one option matched" : "Invalid input";
			case "invalid_element": return `Invalid value in ${e.origin}`;
			default: return "Invalid input";
		}
	};
}, 
// node_modules/zod/v4/core/registries.js
nd, rd = class {
	constructor() {
		this._map = /* @__PURE__ */ new WeakMap(), this._idmap = /* @__PURE__ */ new Map();
	}
	add(e, ...t) {
		let n = t[0];
		return this._map.set(e, n), n && typeof n == "object" && "id" in n && this._idmap.set(n.id, e), this;
	}
	clear() {
		return this._map = /* @__PURE__ */ new WeakMap(), this._idmap = /* @__PURE__ */ new Map(), this;
	}
	remove(e) {
		let t = this._map.get(e);
		return t && typeof t == "object" && "id" in t && this._idmap.delete(t.id), this._map.delete(e), this;
	}
	get(e) {
		let t = e._zod.parent;
		if (t) {
			let n = { ...this.get(t) ?? {} };
			delete n.id;
			let r = {
				...n,
				...this._map.get(e)
			};
			return Object.keys(r).length ? r : void 0;
		}
		return this._map.get(e);
	}
	has(e) {
		return this._map.has(e);
	}
};
(nd = globalThis).__zod_globalRegistry ?? (nd.__zod_globalRegistry = new rd());
var id = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function ad(e) {
	return e.checks &&= [...e.checks], e;
}
// @__NO_SIDE_EFFECTS__
function od(e, t) {
	return new fi({
		check: "less_than",
		..._(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function sd(e, t) {
	return new fi({
		check: "less_than",
		..._(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function cd(e, t) {
	return new pi({
		check: "greater_than",
		..._(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function ld(e, t) {
	return new pi({
		check: "greater_than",
		..._(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function ud(e, t) {
	return new mi({
		check: "multiple_of",
		..._(t),
		value: e
	});
}
// @__NO_SIDE_EFFECTS__
function dd(e, t) {
	return new gi({
		check: "max_length",
		..._(t),
		maximum: e
	});
}
// @__NO_SIDE_EFFECTS__
function fd(e, t) {
	return new _i({
		check: "min_length",
		..._(t),
		minimum: e
	});
}
// @__NO_SIDE_EFFECTS__
function pd(e, t) {
	return new ea({
		check: "length_equals",
		..._(t),
		length: e
	});
}
// @__NO_SIDE_EFFECTS__
function md(e) {
	return new ca({
		check: "overwrite",
		tx: e
	});
}
// node_modules/zod/v4/core/to-json-schema.js
function hd(e, ...t) {
	for (let n of t) for (let t of Reflect.ownKeys(n)) Object.prototype.propertyIsEnumerable.call(n, t) && o(e, t, n[t]);
	return e;
}
function gd(e) {
	let t = e?.target ?? "draft-2020-12";
	return t === "draft-4" && (t = "draft-04"), t === "draft-7" && (t = "draft-07"), {
		processors: e.processors ?? {},
		metadataRegistry: e?.metadata ?? id,
		target: t,
		unrepresentable: e?.unrepresentable ?? "throw",
		override: e?.override ?? (() => {}),
		io: e?.io ?? "output",
		counter: 0,
		seen: /* @__PURE__ */ new Map(),
		sharedDefsExtractedFor: void 0,
		sharedEmitDoneFor: void 0,
		cycles: e?.cycles ?? "ref",
		reused: e?.reused ?? "inline",
		intersections: [],
		deferred: [],
		external: e?.external ?? void 0
	};
}
function k(e, t, n, r, i) {
	let a = typeof t.unrepresentable == "function" ? t.unrepresentable({
		zodSchema: e,
		path: r.path,
		message: i
	}) : t.unrepresentable;
	if (a === "any") return !1;
	if (a === void 0 || a === "throw") throw Error(i);
	return Object.assign(n, a), !0;
}
function A(e, t, n = {
	path: [],
	schemaPath: []
}) {
	var r;
	let i = e._zod.def, a = t.seen.get(e);
	if (a) return a.count++, n.schemaPath.includes(e) && (a.cycle = n.path), a.schema;
	let o = {
		schema: {},
		count: 1,
		cycle: void 0,
		path: n.path
	};
	t.seen.set(e, o), t.sharedDefsExtractedFor = void 0, t.sharedEmitDoneFor = void 0;
	let s = e._zod.toJSONSchema?.();
	if (s) o.schema = s;
	else {
		let r = {
			...n,
			schemaPath: [...n.schemaPath, e],
			path: n.path
		};
		if (e._zod.processJSONSchema) e._zod.processJSONSchema(t, o.schema, r);
		else {
			let n = o.schema, a = t.processors[i.type];
			if (!a) throw Error(`[toJSONSchema]: Non-representable type encountered: ${i.type}`);
			a(e, t, n, r);
		}
		let a = e._zod.parent;
		a && (o.ref ||= a, A(a, t, r), t.seen.get(a).isParent = !0);
	}
	let c = t.metadataRegistry.get(e);
	return c && hd(o.schema, c), t.io === "input" && j(e) && (delete o.schema.examples, delete o.schema.default), t.io === "input" && "_prefault" in o.schema && ((r = o.schema).default ?? (r.default = o.schema._prefault)), delete o.schema._prefault, t.seen.get(e).schema;
}
function _d(e) {
	return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
function ef(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	if (e.external && e.sharedDefsExtractedFor === e.external) return;
	let r = /* @__PURE__ */ new Map();
	for (let t of e.seen.entries()) {
		let n = e.metadataRegistry.get(t[0])?.id;
		if (n) {
			let e = r.get(n);
			if (e && e !== t[0]) throw Error(`Duplicate schema id "${n}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
			r.set(n, t[0]);
		}
	}
	let i = (t) => {
		let r = e.target === "draft-2020-12" ? "$defs" : "definitions";
		if (e.external) {
			let n = e.external.registry.get(t[0])?.id, i = e.external.uri ?? ((e) => e);
			if (n) return { ref: i(n) };
			let a = t[1].defId ?? t[1].schema.id ?? `schema${e.counter++}`;
			return t[1].defId = a, {
				defId: a,
				ref: `${i("__shared")}#/${r}/${_d(a)}`
			};
		}
		let i = `#/${r}/`;
		if (t[1] === n && !t[1].schema.id) return { ref: "#" };
		let a = t[1].schema.id ?? `__schema${e.counter++}`;
		return {
			defId: a,
			ref: i + _d(a)
		};
	}, a = (e) => {
		if (e[1].schema.$ref) return;
		let t = e[1], { ref: n, defId: r } = i(e);
		t.def = { ...t.schema }, r && (t.defId = r);
		let a = t.schema;
		for (let e in a) delete a[e];
		a.$ref = n;
	};
	if (e.cycles === "throw") for (let t of e.seen.entries()) {
		let e = t[1];
		if (e.cycle) throw Error(`Cycle detected: #/${e.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
	}
	for (let n of e.seen.entries()) {
		let r = n[1];
		if (t === n[0]) a(n);
		else {
			if (e.external) {
				let r = e.external.registry.get(n[0])?.id;
				if (t !== n[0] && r) {
					a(n);
					continue;
				}
			}
			(e.metadataRegistry.get(n[0])?.id || r.cycle || r.count > 1 && e.reused === "ref") && a(n);
		}
	}
	e.external && (e.sharedDefsExtractedFor = e.external);
}
function tf(e) {
	let t = e.anyOf;
	if (!Array.isArray(t) || t.length === 0 || e.type !== void 0) return;
	let n = [];
	for (let e of t) {
		if (!e || typeof e != "object") return;
		tf(e);
		let t = Object.keys(e);
		if (t.length !== 1 || t[0] !== "type") return;
		let r = e.type;
		for (let e of Array.isArray(r) ? r : [r]) {
			if (typeof e != "string") return;
			n.includes(e) || n.push(e);
		}
	}
	delete e.anyOf, e.type = n.length === 1 ? n[0] : n;
}
var nf = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]), rf = ["oneOf", "anyOf"];
function af(e) {
	let t = e.additionalProperties;
	return t === void 0 || t === !1 || typeof t != "object" || !t ? null : Object.keys(t).length ? t : null;
}
function of(e) {
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || n.type !== "object") return null;
		for (let e in n) if (!nf.has(e)) return null;
		t.push(n);
	}
	let n = {}, r = /* @__PURE__ */ new Set();
	for (let e of t) {
		for (let r in e.properties) {
			if (Object.prototype.hasOwnProperty.call(n, r)) continue;
			let e = [];
			for (let n of t) {
				let t = n.properties?.[r] ?? af(n);
				t != null && (e.some((e) => JSON.stringify(e) === JSON.stringify(t)) || e.push(t));
			}
			o(n, r, e.length === 1 ? e[0] : of(e) ?? { allOf: e });
		}
		for (let t of e.required ?? []) r.add(t);
	}
	let i = {
		type: "object",
		properties: n
	};
	if (r.size && (i.required = [...r]), t.every((e) => e.additionalProperties === !1)) i.additionalProperties = !1;
	else {
		let e = [];
		for (let n of t) {
			let t = af(n);
			t && !e.some((e) => JSON.stringify(e) === JSON.stringify(t)) && e.push(t);
		}
		e.length === 1 ? i.additionalProperties = e[0] : e.length > 1 && (i.additionalProperties = { allOf: e });
	}
	return i;
}
function sf(e) {
	let t = e.allOf;
	if (!Array.isArray(t) || t.length < 2) return;
	for (let t of nf) if (t in e) return;
	let n = t.filter((e) => rf.some((t) => Array.isArray(e[t]))), r = null;
	if (!n.length) r = of(t);
	else {
		let e = n[0], i = rf.find((t) => Array.isArray(e[t]));
		if (Object.keys(e).length !== 1) return;
		let a = t.filter((t) => t !== e), o = e[i].map((e) => of([...a, e]));
		if (o.some((e) => !e)) return;
		r = { [i]: o };
	}
	r && (delete e.allOf, hd(e, r));
}
function cf(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	let r = (t) => {
		let n = e.seen.get(t);
		if (n.ref === null) return;
		let i = n.def ?? n.schema, a = { ...i }, o = n.ref;
		if (n.ref = null, o) {
			r(o);
			let n = e.seen.get(o), s = n.schema;
			if (s.$ref && (e.target === "draft-07" || e.target === "draft-04" || e.target === "openapi-3.0") ? (i.allOf = i.allOf ?? [], i.allOf.push(s)) : hd(i, s), hd(i, a), t._zod.parent === o) for (let e in i) e !== "$ref" && e !== "allOf" && (e in a || delete i[e]);
			if (s.$ref && n.def) for (let e in i) e !== "$ref" && e !== "allOf" && e in n.def && JSON.stringify(i[e]) === JSON.stringify(n.def[e]) && delete i[e];
		}
		let s = t._zod.parent;
		if (s && s !== o) {
			r(s);
			let t = e.seen.get(s);
			if (t?.schema.$ref && (i.$ref = t.schema.$ref, t.def)) for (let e in i) e !== "$ref" && e !== "allOf" && e in t.def && JSON.stringify(i[e]) === JSON.stringify(t.def[e]) && delete i[e];
		}
		e.override({
			zodSchema: t,
			jsonSchema: i,
			path: n.path ?? []
		});
	};
	if (!e.external || e.sharedEmitDoneFor !== e.external) {
		for (let t of [...e.seen.entries()].reverse()) r(t[0]);
		if (e.target !== "openapi-3.0") for (let t of e.seen.entries()) tf(t[1].def ?? t[1].schema);
		for (let t of e.deferred) t();
		if (e.intersections.length) {
			let t = /* @__PURE__ */ new Map();
			for (let n of e.seen.values()) for (let e of [n.schema, n.def]) {
				let n = e?.allOf;
				if (!Array.isArray(n)) continue;
				let r = t.get(n);
				r ? r.push(e) : t.set(n, [e]);
			}
			for (let n of e.intersections) for (let e of t.get(n) ?? []) sf(e);
		}
	}
	let i = {};
	if (e.target === "draft-2020-12" ? i.$schema = "https://json-schema.org/draft/2020-12/schema" : e.target === "draft-07" ? i.$schema = "http://json-schema.org/draft-07/schema#" : e.target === "draft-04" ? i.$schema = "http://json-schema.org/draft-04/schema#" : e.target, e.external?.uri) {
		let n = e.external.registry.get(t)?.id;
		if (!n) throw Error("Schema is missing an `id` property");
		i.$id = e.external.uri(n);
	}
	hd(i, n.defId ? n.schema : n.def ?? n.schema);
	let a = e.metadataRegistry.get(t)?.id;
	a !== void 0 && i.id === a && delete i.id;
	let s = e.external?.defs ?? {};
	if (!e.external || e.sharedEmitDoneFor !== e.external) for (let t of e.seen.entries()) {
		let e = t[1];
		e.def && e.defId && (e.def.id === e.defId && delete e.def.id, o(s, e.defId, e.def));
	}
	e.external && (e.sharedEmitDoneFor = e.external), e.external || Object.keys(s).length > 0 && (e.target === "draft-2020-12" ? i.$defs = s : i.definitions = s);
	try {
		let n = JSON.parse(JSON.stringify(i));
		return Object.defineProperty(n, "~standard", {
			value: {
				...t["~standard"],
				jsonSchema: {
					input: uf(t, "input", e.processors),
					output: uf(t, "output", e.processors)
				}
			},
			enumerable: !1,
			writable: !1
		}), n;
	} catch {
		throw Error("Error converting schema to JSON.");
	}
}
function j(e, t) {
	let n = t ?? { seen: /* @__PURE__ */ new Set() };
	if (n.seen.has(e)) return !1;
	n.seen.add(e);
	let r = e._zod.def;
	if (r.type === "transform") return !0;
	if (r.type === "array") return j(r.element, n);
	if (r.type === "set") return j(r.valueType, n);
	if (r.type === "lazy") return j(r.getter(), n);
	if (r.type === "promise" || r.type === "optional" || r.type === "nonoptional" || r.type === "nullable" || r.type === "readonly" || r.type === "default" || r.type === "prefault" || r.type === "catch") return j(r.innerType, n);
	if (r.type === "intersection") return j(r.left, n) || j(r.right, n);
	if (r.type === "record" || r.type === "map") return j(r.keyType, n) || j(r.valueType, n);
	if (r.type === "pipe") return e._zod.traits.has("$ZodCodec") ? !0 : j(r.in, n) || j(r.out, n);
	if (r.type === "object") {
		for (let e in r.shape) if (j(r.shape[e], n)) return !0;
		return !1;
	}
	if (r.type === "union") {
		for (let e of r.options) if (j(e, n)) return !0;
		return !1;
	}
	if (r.type === "tuple") {
		for (let e of r.items) if (j(e, n)) return !0;
		return !!(r.rest && j(r.rest, n));
	}
	return !1;
}
var lf = (e, t = {}) => (n) => {
	let r = gd({
		...n,
		processors: t
	});
	return A(e, r), ef(r, e), cf(r, e);
}, uf = (e, t, n = {}) => (r) => {
	let { libraryOptions: i, target: a } = r ?? {}, o = gd({
		...i ?? {},
		target: a,
		io: t,
		processors: n
	});
	return A(e, o), ef(o, e), cf(o, e);
}, 
// node_modules/zod/v4/core/json-schema-processors.js
df = (e, t, n) => {
	(e[t] === void 0 || n > e[t]) && (e[t] = n);
}, ff = (e, t, n) => {
	(e[t] === void 0 || n < e[t]) && (e[t] = n);
}, pf = (e, t) => {
	df(e, "minimum", t), ff(e, "maximum", t);
}, mf = (e, t) => {
	e.multipleOf ??= [], e.multipleOf.includes(t) || e.multipleOf.push(t);
}, hf = (e, t) => {
	e.patterns ??= /* @__PURE__ */ new Set(), e.patterns.add(t);
}, gf = (e, t) => {
	e.mime = e.mime ? e.mime.filter((e) => t.includes(e)) : [...t];
}, _f = (e, t) => {
	e.format = t, t.includes("int") && (e.isInt = !0);
}, ep = (e, t) => df(e, "minimum", t.minimum), tp = (e, t) => ff(e, "maximum", t.maximum), np = (e) => (t, n) => {
	_f(t, n.format);
	let [r, i] = e[n.format];
	df(t, "minimum", r), ff(t, "maximum", i);
}, rp = {
	greater_than: (e, t) => df(e, t.inclusive ? "minimum" : "exclusiveMinimum", t.value),
	less_than: (e, t) => ff(e, t.inclusive ? "maximum" : "exclusiveMaximum", t.value),
	multiple_of: (e, t) => mf(e, t.value),
	number_format: np(oe),
	bigint_format: np(e),
	min_length: ep,
	max_length: tp,
	length_equals: (e, t) => pf(e, t.length),
	min_size: ep,
	max_size: tp,
	size_equals: (e, t) => pf(e, t.size),
	string_format: (e, t) => {
		_f(e, t.format), t.pattern && hf(e, t.pattern), (t.format === "base64" || t.format === "base64url") && (e.contentEncoding = t.format), (t.local || t.precision === -1) && (e.laxFormat = !0);
	},
	mime_type: (e, t) => gf(e, t.mime)
};
function M(e) {
	let t = {}, n = e._zod.def, r = e._zod.traits.has("$ZodCheck") ? [e, ...n.checks ?? []] : n.checks ?? [];
	for (let e of r) rp[e._zod.def.check]?.(t, e._zod.def);
	let i = e._zod.bag;
	i.minimum !== void 0 && df(t, "minimum", i.minimum), i.exclusiveMinimum !== void 0 && df(t, "exclusiveMinimum", i.exclusiveMinimum), i.maximum !== void 0 && ff(t, "maximum", i.maximum), i.exclusiveMaximum !== void 0 && ff(t, "exclusiveMaximum", i.exclusiveMaximum), i.multipleOf !== void 0 && mf(t, i.multipleOf), i.format !== void 0 && (t.format ??= i.format, i.format.includes("int") && (t.isInt = !0)), i.mime && gf(t, i.mime);
	for (let e of i.patterns ?? []) hf(t, e);
	return t;
}
var ip = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
}, ap = /* @__PURE__ */ new Map([[cs, hr], [us, gr]]), op = (e) => ap.get(e) ?? e, sp = (e, t, n, r) => {
	n.type = "string";
	let { minimum: i, maximum: a, format: o, patterns: s, contentEncoding: c, laxFormat: l } = M(e);
	if (typeof i == "number" && (n.minLength = i), typeof a == "number" && (n.maxLength = a), o && (n.format = ip[o] ?? o, n.format === "" && delete n.format, o === "time" || l) && delete n.format, c && (n.contentEncoding = c), s && s.size > 0) {
		let e = [...s].map(op);
		e.length === 1 ? n.pattern = e[0].source : e.length > 1 && (n.allOf = [...e.map((e) => ({
			...t.target === "draft-07" || t.target === "draft-04" || t.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: e.source
		}))]);
	}
}, cp = (e, t, n, r) => {
	let { minimum: i, maximum: a, multipleOf: o, exclusiveMaximum: s, exclusiveMinimum: c, isInt: l } = M(e);
	n.type = l ? "integer" : "number";
	let u = typeof c == "number" && c >= (i ?? -1e400), d = typeof s == "number" && s <= (a ?? 1e400), f = t.target === "draft-04" || t.target === "openapi-3.0";
	if (u ? f ? (n.minimum = c, n.exclusiveMinimum = !0) : n.exclusiveMinimum = c : typeof i == "number" && (n.minimum = i), d ? f ? (n.maximum = s, n.exclusiveMaximum = !0) : n.exclusiveMaximum = s : typeof a == "number" && (n.maximum = a), o) {
		let i = /* @__PURE__ */ new Set();
		for (let a of o) Number.isFinite(a) && a !== 0 ? i.add(Math.abs(a)) : k(e, t, n, r, `A multipleOf divisor of ${a} cannot be represented in JSON Schema`);
		let [a, ...s] = i;
		a !== void 0 && (n.multipleOf = a), s.length && (n.allOf = [...n.allOf ?? [], ...s.map((e) => ({ multipleOf: e }))]);
	}
}, lp = (e, t, n, r) => {
	n.type = "boolean";
}, up = (e, t, n, r) => {
	n.not = {};
}, dp = (e, t, n, r) => {
	let i = se(e._zod.def.entries);
	i.length === 0 ? n.not = {} : (i.every((e) => typeof e == "number") && (n.type = "number"), i.every((e) => typeof e == "string") && (n.type = "string"), n.enum = i);
}, fp = (e, t, n, r) => {
	let i = e._zod.def;
	if (i.values.length === 0) {
		n.not = {};
		return;
	}
	let a = [];
	for (let o of i.values) if (o === void 0) {
		if (k(e, t, n, r, "Literal `undefined` cannot be represented in JSON Schema")) return;
	} else if (typeof o == "bigint") {
		if (k(e, t, n, r, "BigInt literals cannot be represented in JSON Schema")) return;
		a.push(Number(o));
	} else a.push(o);
	if (a.length !== 0) {
		if (a.length === 1) {
			let e = a[0];
			n.type = e === null ? "null" : typeof e, t.target === "draft-04" || t.target === "openapi-3.0" ? n.enum = [e] : n.const = e;
		} else a.every((e) => typeof e == "number") && (n.type = "number"), a.every((e) => typeof e == "string") && (n.type = "string"), a.every((e) => typeof e == "boolean") && (n.type = "boolean"), a.every((e) => e === null) && (n.type = "null"), n.enum = a;
	}
}, pp = (e, t, n, r) => {
	k(e, t, n, r, "Custom types cannot be represented in JSON Schema");
}, mp = (e, t, n, r) => {
	k(e, t, n, r, "Transforms cannot be represented in JSON Schema");
}, hp = (e, t, n, r) => {
	let i = n, a = e._zod.def, { minimum: o, maximum: s } = M(e);
	typeof o == "number" && (i.minItems = o), typeof s == "number" && (i.maxItems = s), i.type = "array", i.items = A(a.element, t, {
		...r,
		path: [...r.path, "items"]
	});
};
function gp(e) {
	let t = e._zod.def;
	return t.type === "pipe" && t.in._zod.traits.has("$ZodTransform") ? gp(t.out) : t.type === "catch" ? gp(t.innerType) : e._zod.optin;
}
var _p = (e, t, n, r) => {
	let i = e._zod.def, a = i.shape;
	if (Object.getOwnPropertySymbols(a).length && k(e, t, n, r, "Symbol keys cannot be represented in JSON Schema")) return;
	n.type = "object", n.properties = {};
	for (let e in a) o(n.properties, e, A(a[e], t, {
		...r,
		path: [
			...r.path,
			"properties",
			e
		]
	}));
	let s = [];
	for (let e of Object.keys(a)) {
		let n = i.shape[e];
		(t.io === "input" ? gp(n) === void 0 : n._zod.optout === void 0) && s.push(e);
	}
	s.length > 0 && (n.required = s), i.catchall?._zod.def.type === "never" ? n.additionalProperties = !1 : i.catchall ? i.catchall && (n.additionalProperties = A(i.catchall, t, {
		...r,
		path: [...r.path, "additionalProperties"]
	})) : t.io === "output" && (n.additionalProperties = !1);
}, em = (e, t, n, r) => {
	let i = e._zod.def, a = i.inclusive === !1, o = i.options.map((e, n) => A(e, t, {
		...r,
		path: [
			...r.path,
			a ? "oneOf" : "anyOf",
			n
		]
	}));
	a ? n.oneOf = o : n.anyOf = o;
}, tm = (e, t, n, r) => {
	let i = e._zod.def, a = A(i.left, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			0
		]
	}), o = A(i.right, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			1
		]
	}), s = (e) => "allOf" in e && Object.keys(e).length === 1, c = [...s(a) ? a.allOf : [a], ...s(o) ? o.allOf : [o]];
	n.allOf = c, t.intersections.push(c);
}, nm = (e, t, n, r) => {
	let i = e._zod.def;
	n.type = "array";
	let a = t.target === "draft-2020-12" ? "prefixItems" : "items", o = t.target === "draft-2020-12" || t.target === "openapi-3.0" ? "items" : "additionalItems", s = i.items.map((e, n) => A(e, t, {
		...r,
		path: [
			...r.path,
			a,
			n
		]
	})), c = i.rest ? A(i.rest, t, {
		...r,
		path: [
			...r.path,
			o,
			...t.target === "openapi-3.0" ? [i.items.length] : []
		]
	}) : null, l = i.items.length;
	for (; l > 0;) {
		let e = i.items[l - 1];
		if (!(t.io === "input" ? gp(e) !== void 0 : e._zod.optout === "optional")) break;
		l--;
	}
	let u = i.items.length, d = !i.rest;
	t.target === "draft-2020-12" ? (n.prefixItems = s, d ? n.items = !1 : c && (n.items = c)) : t.target === "openapi-3.0" ? (n.items = { anyOf: s }, c && n.items.anyOf.push(c)) : (n.items = s, d ? n.additionalItems = !1 : c && (n.additionalItems = c)), l > 0 && (n.minItems = l), d && (n.maxItems = u);
	let { minimum: f, maximum: p } = M(e);
	typeof f == "number" && (n.minItems = f), typeof p == "number" && (n.maxItems = p);
};
function rm(e, t, n) {
	if (t.$ref) {
		if (n.has(t)) return t;
		n.add(t);
		let r = e.get(t)?.def;
		if (!r) return t;
		let i = rm(e, r, n);
		return i === r ? t : i;
	}
	for (let r of ["anyOf", "oneOf"]) {
		let i = t[r];
		if (!Array.isArray(i)) continue;
		let a = i.map((t) => rm(e, t, n));
		a.some((e, t) => e !== i[t]) && (t = {
			...t,
			[r]: a
		});
	}
	let r = Array.isArray(t.type) ? t.type : [t.type], i = !r.includes("string") && r.some((e) => e === "number" || e === "integer"), a = t.enum ?? (t.const === void 0 ? void 0 : [t.const]);
	if (!i && !a?.some((e) => typeof e == "number")) return t;
	let { minimum: o, maximum: s, exclusiveMinimum: c, exclusiveMaximum: l, multipleOf: u, format: d, id: f, ...p } = t;
	return p.enum ? p.enum = p.enum.map((e) => typeof e == "number" ? String(e) : e) : typeof p.const == "number" && (p.const = String(p.const)), i && (p.type = "string", a || (p.pattern = (r.includes("number") ? oi : ai).source)), p;
}
var im = /* @__PURE__ */ new WeakMap(), am = (e, t, n, r) => {
	let i = e._zod.def;
	n.type = "object";
	let a = i.keyType, s = M(a).patterns;
	if (i.mode === "loose" && s && s.size > 0) {
		let e = A(i.valueType, t, {
			...r,
			path: [
				...r.path,
				"patternProperties",
				"*"
			]
		});
		n.patternProperties = {};
		for (let t of s) o(n.patternProperties, op(t).source, e);
	} else {
		if (t.target === "draft-07" || t.target === "draft-2020-12") {
			n.propertyNames = A(i.keyType, t, {
				...r,
				path: [...r.path, "propertyNames"]
			});
			let a = im.get(t);
			a || (a = [], im.set(t, a), t.deferred.push(() => function(e) {
				let t = /* @__PURE__ */ new Map();
				for (let n of e.seen.values()) n.def && !t.has(n.schema) && t.set(n.schema, n);
				let n = /* @__PURE__ */ new Map();
				for (let r of im.get(e) ?? []) {
					let i = e.seen.get(r), a = (i?.def ?? i?.schema)?.propertyNames;
					if (!a || a === !0 || n.has(a)) continue;
					let o = rm(t, a, /* @__PURE__ */ new Set());
					o !== a && n.set(a, o);
				}
				if (n.size) for (let t of e.seen.values()) for (let e of [t.schema, t.def]) {
					let t = e && n.get(e.propertyNames);
					t && (e.propertyNames = t);
				}
			}(t))), a.push(e);
		}
		n.additionalProperties = A(i.valueType, t, {
			...r,
			path: [...r.path, "additionalProperties"]
		});
	}
	let c = a._zod.values, l = t.io === "input" && gp(i.valueType) !== void 0;
	if (c && !i.partial && !l) {
		let e = [...c].filter((e) => typeof e == "string" || typeof e == "number");
		e.length > 0 && (n.required = e.map(String));
	}
}, om = (e, t, n, r) => {
	let i = e._zod.def, a = A(i.innerType, t, r), o = t.seen.get(e);
	t.target === "openapi-3.0" ? (o.ref = i.innerType, n.nullable = !0) : n.anyOf = [a, { type: "null" }];
}, sm = (e, t, n, r) => {
	let i = e._zod.def;
	A(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, cm = Symbol();
function lm(e, t, n, r, i) {
	let a = !1, o = JSON.stringify(e, (e, t) => typeof t == "bigint" ? (a = !0, null) : t);
	return a ? (k(t, n, r, i, "BigInt defaults cannot be represented in JSON Schema"), cm) : JSON.parse(o);
}
var um = (e, t, n, r) => {
	let i = e._zod.def;
	A(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o = lm(i.defaultValue, e, t, n, r);
	o !== cm && (n.default = o);
}, dm = (e, t, n, r) => {
	let i = e._zod.def;
	A(i.innerType, t, r);
	let a = t.seen.get(e);
	if (a.ref = i.innerType, t.io !== "input") return;
	let o = lm(i.defaultValue, e, t, n, r);
	o !== cm && (n._prefault = o);
}, fm = (e, t, n, r) => {
	let i = e._zod.def;
	A(i.innerType, t, r);
	let a = t.seen.get(e), o;
	a.ref = i.innerType;
	try {
		o = i.catchValue(void 0);
	} catch {
		k(e, t, n, r, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	n.default = o;
}, pm = (e, t, n, r) => {
	let i = e._zod.def, a = i.in._zod.traits.has("$ZodTransform"), o = t.io === "input" ? a ? i.out : i.in : i.out;
	A(o, t, r);
	let s = t.seen.get(e);
	s.ref = o;
}, mm = (e, t, n, r) => {
	let i = e._zod.def;
	A(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType, n.readOnly = !0;
}, hm = (e, t, n, r) => {
	let i = e._zod.def;
	A(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, 
// node_modules/zod/v4/classic/errors.js
gm = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function _m(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		get() {
			let e = n(this);
			return Object.defineProperty(this, t, {
				value: e,
				configurable: !0,
				writable: !0
			}), e;
		},
		set(e) {
			Object.defineProperty(this, t, {
				value: e,
				configurable: !0,
				writable: !0
			});
		}
	});
}
var N = /*@__PURE__*/ r("ZodError", (e, t) => {
	_t.init(e, t), e.name = "ZodError";
	let n = Object.getPrototypeOf(e);
	gm.has(n) || (gm.add(n), _m(n, "format", (e) => (t) => nn(e, t)), _m(n, "flatten", (e) => (t) => tn(e, t)), _m(n, "addIssue", (e) => (t) => {
		e.issues.push(t), e.message = JSON.stringify(e.issues, lt, 2);
	}), _m(n, "addIssues", (e) => (t) => {
		e.issues.push(...t), e.message = JSON.stringify(e.issues, lt, 2);
	}), Object.defineProperty(n, "isEmpty", {
		configurable: !0,
		enumerable: !1,
		get() {
			return this.issues.length === 0;
		}
	}));
}, void 0, { Parent: Error }), 
// node_modules/zod/v4/classic/parse.js
eh = /* @__PURE__ */ an(N), th = /* @__PURE__ */ on(N), nh = /* @__PURE__ */ sn(N), rh = /* @__PURE__ */ ln(N), ih = /* @__PURE__ */ mn(N), ah = /* @__PURE__ */ hn(N), oh = /* @__PURE__ */ gn(N), sh = /* @__PURE__ */ _n(N), ch = /* @__PURE__ */ ((e) => (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return sn(e)(t, n, i);
})(N), lh = /* @__PURE__ */ ((e) => (t, n, r) => sn(e)(t, n, r))(N), uh = /* @__PURE__ */ ((e) => async (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return ln(e)(t, n, i);
})(N), dh = /* @__PURE__ */ ((e) => async (t, n, r) => ln(e)(t, n, r))(N);
function fh() {
	w.memoizer || T({ memoizer: ed });
}
var P = /*@__PURE__*/ r("ZodType", (e, t) => (w.localeError || T({ localeError: td() }), D.init(e, t), e.def = t, e.type = t.type, e), {
	check(...e) {
		let t = this.def;
		return this.clone(f(t, { checks: [...t.checks ?? [], ...e.map((e) => typeof e == "function" ? { _zod: {
			check: e,
			def: { check: "custom" },
			onattach: []
		} } : e)] }), { parent: !0 });
	},
	with(...e) {
		return this.check(...e);
	},
	clone(e, t) {
		return g(this, e, t);
	},
	brand() {
		return this;
	},
	register(e, t) {
		return e.add(this, t), this;
	},
	refine(e, t) {
		return this.check(_1(e, t));
	},
	superRefine(e, t) {
		return this.check(/* @__PURE__ */ function(e, t) {
			let n = /* @__PURE__ */ function(e, t) {
				let n = new E({
					check: "custom",
					..._(t)
				});
				return n._zod.check = e, n;
			}((t) => (t.addIssue = (e) => {
				typeof e == "string" ? t.issues.push(tt(e, t.value, n._zod.def)) : (e.fatal && (e.continue = !1), e.code ??= "custom", "input" in e || (e.input = t.value), e.inst ??= n, e.continue ??= !n._zod.def.abort, t.issues.push(tt(e)));
			}, e(t.value, t)), t);
			return n;
		}(e, t));
	},
	overwrite(e) {
		return this.check(/* @__PURE__ */ md(e));
	},
	optional() {
		return i1(this);
	},
	exactOptional() {
		return function(e) {
			return new a1({
				type: "optional",
				innerType: e
			});
		}(this);
	},
	nullable() {
		return s1(this);
	},
	nullish() {
		return i1(s1(this));
	},
	nonoptional(e) {
		return function(e, t) {
			return new u1({
				type: "nonoptional",
				innerType: e,
				..._(t)
			});
		}(this, e);
	},
	array() {
		return z(this);
	},
	or(e) {
		return f_([this, e]);
	},
	and(e) {
		return function(e, t) {
			return new p_({
				type: "intersection",
				left: e,
				right: t
			});
		}(this, e);
	},
	transform(e) {
		return p1(this, n1(e));
	},
	default(e) {
		return function(e, t) {
			return new c1({
				type: "default",
				innerType: e,
				get defaultValue() {
					return typeof t == "function" ? t() : ne(t);
				}
			});
		}(this, e);
	},
	prefault(e) {
		return function(e, t) {
			return new l1({
				type: "prefault",
				innerType: e,
				get defaultValue() {
					return typeof t == "function" ? t() : ne(t);
				}
			});
		}(this, e);
	},
	catch(e) {
		return function(e, t) {
			return new d1({
				type: "catch",
				innerType: e,
				catchValue: typeof t == "function" ? t : function(e) {
					let t = () => e;
					return t[ct] = !0, t;
				}(t)
			});
		}(this, e);
	},
	pipe(e) {
		return p1(this, e);
	},
	readonly() {
		return function(e) {
			return new h1({
				type: "readonly",
				innerType: e
			});
		}(this);
	},
	describe(e) {
		let t = this.clone();
		return id.add(t, { description: e }), t;
	},
	meta(...e) {
		if (e.length === 0) return id.get(this);
		let t = this.clone();
		return id.add(t, e[0]), t;
	},
	isOptional() {
		return this.safeParse(void 0).success;
	},
	isNullable() {
		return this.safeParse(null).success;
	},
	apply(e, ...t) {
		return t.length === 0 ? e(this) : e(this, ...t);
	},
	get "~standard"() {
		return nt(this, "~standard", {
			...pa(this),
			jsonSchema: {
				input: uf(this, "input"),
				output: uf(this, "output")
			}
		});
	},
	set "~standard"(e) {
		x(this, "~standard", e);
	},
	parse: function e(t, n) {
		return eh(this, t, n, { callee: e });
	},
	parseAsync: async function e(t, n) {
		return await th(this, t, n, { callee: e });
	},
	safeParse(e, t) {
		return nh(this, e, t);
	},
	async safeParseAsync(e, t) {
		return rh(this, e, t);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(e) {
		x(this, "spa", e);
	},
	validate(e, t) {
		return fn(this, e, t);
	},
	validateAsync(e, t) {
		return pn(this, e, t);
	},
	encode: function e(t, n) {
		return ih(this, t, n, { callee: e });
	},
	decode: function e(t, n) {
		return ah(this, t, n, { callee: e });
	},
	encodeAsync: async function e(t, n) {
		return await oh(this, t, n, { callee: e });
	},
	decodeAsync: async function e(t, n) {
		return await sh(this, t, n, { callee: e });
	},
	safeEncode(e, t) {
		return ch(this, e, t);
	},
	safeDecode(e, t) {
		return lh(this, e, t);
	},
	async safeEncodeAsync(e, t) {
		return uh(this, e, t);
	},
	async safeDecodeAsync(e, t) {
		return dh(this, e, t);
	},
	toJSONSchema(e) {
		return lf(this, {})(e);
	},
	get description() {
		return id.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
}), ph = /*@__PURE__*/ r("_ZodString", (e, t) => {
	ma.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => sp(e, t, n, r);
}, /*@__PURE__*/ t({
	format: (e) => M(e).format ?? null,
	minLength: (e) => M(e).minimum ?? null,
	maxLength: (e) => M(e).maximum ?? null
}, {
	regex(...e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new na({
				check: "string_format",
				format: "regex",
				..._(t),
				pattern: e
			});
		}(...e));
	},
	includes(...e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new aa({
				check: "string_format",
				format: "includes",
				..._(t),
				includes: e
			});
		}(...e));
	},
	startsWith(...e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new oa({
				check: "string_format",
				format: "starts_with",
				..._(t),
				prefix: e
			});
		}(...e));
	},
	endsWith(...e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new sa({
				check: "string_format",
				format: "ends_with",
				..._(t),
				suffix: e
			});
		}(...e));
	},
	min(...e) {
		return this.check(/* @__PURE__ */ fd(...e));
	},
	max(...e) {
		return this.check(/* @__PURE__ */ dd(...e));
	},
	length(...e) {
		return this.check(/* @__PURE__ */ pd(...e));
	},
	nonempty(...e) {
		return this.check(/* @__PURE__ */ fd(1, ...e));
	},
	lowercase(e) {
		return this.check(/* @__PURE__ */ function(e) {
			return new ra({
				check: "string_format",
				format: "lowercase",
				..._(e)
			});
		}(e));
	},
	uppercase(e) {
		return this.check(/* @__PURE__ */ function(e) {
			return new ia({
				check: "string_format",
				format: "uppercase",
				..._(e)
			});
		}(e));
	},
	trim() {
		return this.check(/* @__PURE__ */ md((e) => e.trim()));
	},
	normalize(...e) {
		return this.check(/* @__PURE__ */ function(e) {
			return /* @__PURE__ */ md((t) => t.normalize(e));
		}(...e));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ md((e) => e.toLowerCase()));
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ md((e) => e.toUpperCase()));
	},
	slugify() {
		return this.check(/* @__PURE__ */ md((e) => e.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "")));
	}
})), mh = /*@__PURE__*/ r("ZodString", (e, t) => {
	ma.init(e, t), ph.init(e, t);
}, {
	email(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "email",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(tg, e));
	},
	url(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "url",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(ig, e));
	},
	jwt(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "jwt",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(t_, e));
	},
	emoji(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "emoji",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(ag, e));
	},
	guid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "guid",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(ng, e));
	},
	uuid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(rg, e));
	},
	uuidv4(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: !1,
				version: "v4",
				..._(t)
			});
		}(rg, e));
	},
	uuidv6(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: !1,
				version: "v6",
				..._(t)
			});
		}(rg, e));
	},
	uuidv7(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: !1,
				version: "v7",
				..._(t)
			});
		}(rg, e));
	},
	nanoid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "nanoid",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(og, e));
	},
	cuid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "cuid",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(sg, e));
	},
	cuid2(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "cuid2",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(cg, e));
	},
	ulid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "ulid",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(lg, e));
	},
	base64(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "base64",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(gg, e));
	},
	base64url(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "base64url",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(_g, e));
	},
	xid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "xid",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(ug, e));
	},
	ksuid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "ksuid",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(dg, e));
	},
	ipv4(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "ipv4",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(fg, e));
	},
	ipv6(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "ipv6",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(pg, e));
	},
	cidrv4(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "cidrv4",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(mg, e));
	},
	cidrv6(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "cidrv6",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(hg, e));
	},
	e164(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "e164",
				check: "string_format",
				abort: !1,
				..._(t)
			});
		}(e_, e));
	},
	datetime(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "datetime",
				check: "string_format",
				offset: !1,
				local: !1,
				precision: null,
				..._(t)
			});
		}(hh, e));
	},
	date(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "date",
				check: "string_format",
				..._(t)
			});
		}(gh, e));
	},
	time(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "time",
				check: "string_format",
				precision: null,
				..._(t)
			});
		}(_h, e));
	},
	duration(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "duration",
				check: "string_format",
				..._(t)
			});
		}(eg, e));
	}
});
function F(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(ad({
			type: "string",
			..._(t)
		}));
	}(mh, e);
}
var I = /*@__PURE__*/ r("ZodStringFormat", (e, t) => {
	O.init(e, t), ph.init(e, t);
}), hh = /*@__PURE__*/ r("ZodISODateTime", (e, t) => {
	ho.init(e, t), I.init(e, t);
}), gh = /*@__PURE__*/ r("ZodISODate", (e, t) => {
	go.init(e, t), I.init(e, t);
}), _h = /*@__PURE__*/ r("ZodISOTime", (e, t) => {
	_o.init(e, t), I.init(e, t);
}), eg = /*@__PURE__*/ r("ZodISODuration", (e, t) => {
	es.init(e, t), I.init(e, t);
}), tg = /*@__PURE__*/ r("ZodEmail", (e, t) => {
	_a.init(e, t), I.init(e, t);
}), ng = /*@__PURE__*/ r("ZodGUID", (e, t) => {
	ha.init(e, t), I.init(e, t);
}), rg = /*@__PURE__*/ r("ZodUUID", (e, t) => {
	ga.init(e, t), I.init(e, t);
}), ig = /*@__PURE__*/ r("ZodURL", (e, t) => {
	oo.init(e, t), I.init(e, t);
}), ag = /*@__PURE__*/ r("ZodEmoji", (e, t) => {
	so.init(e, t), I.init(e, t);
}), og = /*@__PURE__*/ r("ZodNanoID", (e, t) => {
	co.init(e, t), I.init(e, t);
}), sg = /*@__PURE__*/ r("ZodCUID", (e, t) => {
	lo.init(e, t), I.init(e, t);
}), cg = /*@__PURE__*/ r("ZodCUID2", (e, t) => {
	uo.init(e, t), I.init(e, t);
}), lg = /*@__PURE__*/ r("ZodULID", (e, t) => {
	fo.init(e, t), I.init(e, t);
}), ug = /*@__PURE__*/ r("ZodXID", (e, t) => {
	po.init(e, t), I.init(e, t);
}), dg = /*@__PURE__*/ r("ZodKSUID", (e, t) => {
	mo.init(e, t), I.init(e, t);
}), fg = /*@__PURE__*/ r("ZodIPv4", (e, t) => {
	ts.init(e, t), I.init(e, t);
}), pg = /*@__PURE__*/ r("ZodIPv6", (e, t) => {
	is.init(e, t), I.init(e, t);
}), mg = /*@__PURE__*/ r("ZodCIDRv4", (e, t) => {
	as.init(e, t), I.init(e, t);
}), hg = /*@__PURE__*/ r("ZodCIDRv6", (e, t) => {
	os.init(e, t), I.init(e, t);
}), gg = /*@__PURE__*/ r("ZodBase64", (e, t) => {
	ls.init(e, t), I.init(e, t);
}), _g = /*@__PURE__*/ r("ZodBase64URL", (e, t) => {
	ds.init(e, t), I.init(e, t);
}), e_ = /*@__PURE__*/ r("ZodE164", (e, t) => {
	fs.init(e, t), I.init(e, t);
}), t_ = /*@__PURE__*/ r("ZodJWT", (e, t) => {
	ms.init(e, t), I.init(e, t);
}), n_ = /*@__PURE__*/ r("ZodNumber", (e, t) => {
	hs.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => cp(e, t, n, r), e.isFinite = !0;
}, /*@__PURE__*/ t({
	minValue: (e) => {
		let { minimum: t, exclusiveMinimum: n } = M(e);
		return Math.max(t ?? -1e400, n ?? -1e400);
	},
	maxValue: (e) => {
		let { maximum: t, exclusiveMaximum: n } = M(e);
		return Math.min(t ?? 1e400, n ?? 1e400);
	},
	isInt: (e) => {
		let { isInt: t, multipleOf: n } = M(e);
		return !!t || !!n?.some(Number.isSafeInteger);
	},
	format: (e) => M(e).format ?? null
}, {
	gt(e, t) {
		return this.check(/* @__PURE__ */ cd(e, t));
	},
	gte(e, t) {
		return this.check(/* @__PURE__ */ ld(e, t));
	},
	min(e, t) {
		return this.check(/* @__PURE__ */ ld(e, t));
	},
	lt(e, t) {
		return this.check(/* @__PURE__ */ od(e, t));
	},
	lte(e, t) {
		return this.check(/* @__PURE__ */ sd(e, t));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ sd(e, t));
	},
	int(e) {
		return this.check(i_(e));
	},
	safe(e) {
		return this.check(i_(e));
	},
	positive(e) {
		return this.check(/* @__PURE__ */ cd(0, e));
	},
	nonnegative(e) {
		return this.check(/* @__PURE__ */ ld(0, e));
	},
	negative(e) {
		return this.check(/* @__PURE__ */ od(0, e));
	},
	nonpositive(e) {
		return this.check(/* @__PURE__ */ sd(0, e));
	},
	multipleOf(e, t) {
		return this.check(/* @__PURE__ */ ud(e, t));
	},
	step(e, t) {
		return this.check(/* @__PURE__ */ ud(e, t));
	},
	finite() {
		return this;
	}
}));
function L(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(ad({
			type: "number",
			checks: [],
			..._(t)
		}));
	}(n_, e);
}
var r_ = /*@__PURE__*/ r("ZodNumberFormat", (e, t) => {
	gs.init(e, t), n_.init(e, t);
});
function i_(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e({
			type: "number",
			check: "number_format",
			abort: !1,
			format: "safeint",
			..._(t)
		});
	}(r_, e);
}
var a_ = /*@__PURE__*/ r("ZodBoolean", (e, t) => {
	_s.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => lp(e, t, n, r);
});
function R(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e({
			type: "boolean",
			..._(t)
		});
	}(a_, e);
}
var o_ = /*@__PURE__*/ r("ZodUnknown", (e, t) => {
	ec.init(e, t), P.init(e, t), e._zod.processJSONSchema = (e, t, n) => void 0;
});
function s_() {
	return /* @__PURE__ */ function(e) {
		return new e({ type: "unknown" });
	}(o_);
}
var c_ = /*@__PURE__*/ r("ZodNever", (e, t) => {
	tc.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => up(e, t, n, r);
}), l_ = /*@__PURE__*/ r("ZodArray", (e, t) => {
	fh(), ic.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => hp(e, t, n, r), e.element = t.element;
}, {
	min(e, t) {
		return this.check(/* @__PURE__ */ fd(e, t));
	},
	nonempty(e) {
		return this.check(/* @__PURE__ */ fd(1, e));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ dd(e, t));
	},
	length(e, t) {
		return this.check(/* @__PURE__ */ pd(e, t));
	},
	unwrap() {
		return this.element;
	}
});
function z(e, t) {
	return /* @__PURE__ */ function(e, t, n) {
		return new e({
			type: "array",
			element: t,
			..._(n)
		});
	}(l_, e, t);
}
var u_ = /*@__PURE__*/ r("ZodObject", (e, t) => {
	fh(), uc.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => _p(e, t, n, r), function(e, t, n, r) {
		let i = function(e, t) {
			let n = Object.getPrototypeOf(e);
			return t in n ? void 0 : n;
		}(e, t);
		i && Object.defineProperty(i, t, {
			configurable: !0,
			get() {
				let e = {
					configurable: !0,
					writable: !0,
					enumerable: r,
					value: void 0
				};
				return Object.defineProperty(this, t, e), e.value = n(this), Object.defineProperty(this, t, e), e.value;
			},
			set(e) {
				Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					enumerable: r,
					value: e
				});
			}
		});
	}(e, "shape", (e) => e._zod.def.shape, !1);
}, {
	keyof() {
		return V(Object.keys(this._zod.def.shape));
	},
	catchall(e) {
		return this.clone(f(this._zod.def, { catchall: e }));
	},
	passthrough() {
		return this.clone(f(this._zod.def, { catchall: s_() }));
	},
	loose() {
		return this.clone(f(this._zod.def, { catchall: s_() }));
	},
	strict() {
		return this.clone(f(this._zod.def, { catchall: function(e) {
			return /* @__PURE__ */ function(e, t) {
				return new e({
					type: "never",
					..._(t)
				});
			}(c_, e);
		}() }));
	},
	strip() {
		return this.clone(f(this._zod.def, { catchall: void 0 }));
	},
	extend(e) {
		return function(e, t) {
			if (!te(t)) throw Error("Invalid input to extend: expected a plain object");
			let n = e._zod.def.checks;
			if (n && n.length > 0) {
				let n = c(e);
				for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
			}
			return g(e, f(e._zod.def, { shape: le(e, t) }));
		}(this, e);
	},
	safeExtend(e) {
		return function(e, t) {
			if (!te(t)) throw Error("Invalid input to safeExtend: expected a plain object");
			return g(e, f(e._zod.def, { shape: le(e, t) }));
		}(this, e);
	},
	merge(e) {
		return function(e, t) {
			if (!t?._zod?.def) throw Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
			if (e._zod.def.checks?.length) throw Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
			let n = {};
			return d(n, e, Reflect.ownKeys(c(e))), d(n, t, Reflect.ownKeys(c(t))), g(e, f(e._zod.def, {
				shape: n,
				get catchall() {
					return t._zod.def.catchall;
				},
				checks: t._zod.def.checks ?? []
			}));
		}(this, e);
	},
	pick(e) {
		return function(e, t) {
			let n = e._zod.def, r = n.checks;
			if (r && r.length > 0) throw Error(".pick() cannot be used on object schemas containing refinements");
			let i = {};
			return d(i, e, ce(e, t)), g(e, f(n, {
				shape: i,
				checks: []
			}));
		}(this, e);
	},
	omit(e) {
		return function(e, t) {
			let n = e._zod.def, r = n.checks;
			if (r && r.length > 0) throw Error(".omit() cannot be used on object schemas containing refinements");
			let i = new Set(ce(e, t)), a = {};
			return d(a, e, Reflect.ownKeys(c(e)).filter((e) => !i.has(e))), g(e, f(n, {
				shape: a,
				checks: []
			}));
		}(this, e);
	},
	partial(...e) {
		return ue(r1, this, e[0]);
	},
	exactPartial(...e) {
		return ue(a1, this, e[0], "exactPartial");
	},
	required(...e) {
		return function(e, t, n) {
			let r = n ? new Set(ce(t, n)) : void 0, i = {};
			return d(i, t, Reflect.ownKeys(c(t)), (t, n) => r && !r.has(n) ? t : new e({
				type: "nonoptional",
				innerType: t
			})), g(t, f(t._zod.def, { shape: i }));
		}(u1, this, e[0]);
	}
});
function B(e, t) {
	return new u_({
		type: "object",
		shape: e ?? {},
		..._(t)
	});
}
var d_ = /*@__PURE__*/ r("ZodUnion", (e, t) => {
	fc.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => em(e, t, n, r), e.options = t.options;
});
function f_(e, t) {
	return new d_({
		type: "union",
		options: e,
		..._(t)
	});
}
var p_ = /*@__PURE__*/ r("ZodIntersection", (e, t) => {
	pc.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => tm(e, t, n, r);
}), m_ = /*@__PURE__*/ r("ZodTuple", (e, t) => {
	fh(), gc.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => nm(e, t, n, r);
}, {
	rest(e) {
		return this.clone({
			...this._zod.def,
			rest: e
		});
	},
	partial() {
		let e = this._zod.def;
		if (e.checks?.length) throw Error(".partial() cannot be used on tuple schemas containing refinements");
		return this.clone({
			...e,
			items: e.items.map((e) => new r1({
				type: "optional",
				innerType: e
			}))
		});
	}
}), h_ = /*@__PURE__*/ r("ZodRecord", (e, t) => {
	fh(), nl.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => am(e, t, n, r), e.keyType = t.keyType, e.valueType = t.valueType;
});
function g_(e, t, n) {
	return !t || !t._zod ? new h_({
		type: "record",
		keyType: F(),
		valueType: e,
		..._(t)
	}) : new h_({
		type: "record",
		keyType: e,
		valueType: t,
		..._(n)
	});
}
var __ = /*@__PURE__*/ r("ZodEnum", (e, t) => {
	rl.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => dp(e, t, n, r), e.enum = t.entries, e.options = [...e._zod.values];
	let n = new Set(Object.keys(t.entries));
	e.extract = (e, r) => {
		let i = {};
		for (let r of e) if (n.has(r)) i[r] = t.entries[r];
		else throw Error(`Key ${r} not found in enum`);
		return new __({
			...t,
			checks: [],
			..._(r),
			entries: i
		});
	}, e.exclude = (e, r) => {
		let i = { ...t.entries };
		for (let t of e) if (n.has(t)) delete i[t];
		else throw Error(`Key ${t} not found in enum`);
		return new __({
			...t,
			checks: [],
			..._(r),
			entries: i
		});
	};
});
function V(e, t) {
	return new __({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		..._(t)
	});
}
var e1 = /*@__PURE__*/ r("ZodLiteral", (e, t) => {
	il.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => fp(e, t, n, r), e.values = new Set(t.values), Object.defineProperty(e, "value", { get() {
		if (t.values.length > 1) throw Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return t.values[0];
	} });
});
function H(e, t) {
	return new e1({
		type: "literal",
		values: Array.isArray(e) ? e : [e],
		..._(t)
	});
}
var t1 = /*@__PURE__*/ r("ZodTransform", (e, t) => {
	fh(), al.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => mp(e, t, n, r), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new pt(e.constructor.name);
		n.addIssue = (r) => {
			typeof r == "string" ? n.issues.push(tt(r, n.value, t)) : (r.fatal && (r.continue = !1), r.code ??= "custom", "input" in r || (r.input = n.value), r.inst ??= e, n.issues.push(tt(r)));
		};
		let i = t.transform(n.value, n);
		return i instanceof Promise ? i.then((e) => (n.value = e, n)) : (n.value = i, n);
	};
});
function n1(e) {
	return new t1({
		type: "transform",
		transform: e
	});
}
var r1 = /*@__PURE__*/ r("ZodOptional", (e, t) => {
	sl.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => hm(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function i1(e) {
	return new r1({
		type: "optional",
		innerType: e
	});
}
var a1 = /*@__PURE__*/ r("ZodExactOptional", (e, t) => {
	cl.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => hm(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
}), o1 = /*@__PURE__*/ r("ZodNullable", (e, t) => {
	ll.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => om(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function s1(e) {
	return new o1({
		type: "nullable",
		innerType: e
	});
}
var c1 = /*@__PURE__*/ r("ZodDefault", (e, t) => {
	ul.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => um(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeDefault = e.unwrap;
}), l1 = /*@__PURE__*/ r("ZodPrefault", (e, t) => {
	fl.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => dm(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
}), u1 = /*@__PURE__*/ r("ZodNonOptional", (e, t) => {
	pl.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => sm(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
}), d1 = /*@__PURE__*/ r("ZodCatch", (e, t) => {
	gl.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => fm(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeCatch = e.unwrap;
}), f1 = /*@__PURE__*/ r("ZodPipe", (e, t) => {
	_l.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => pm(e, t, n, r), e.in = t.in, e.out = t.out;
});
function p1(e, t) {
	return new f1({
		type: "pipe",
		in: e,
		out: t
	});
}
var m1 = /*@__PURE__*/ r("ZodPreprocess", (e, t) => {
	f1.init(e, t), tu.init(e, t);
}), h1 = /*@__PURE__*/ r("ZodReadonly", (e, t) => {
	nu.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => mm(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
}), g1 = /*@__PURE__*/ r("ZodCustom", (e, t) => {
	iu.init(e, t), P.init(e, t), e._zod.processJSONSchema = (t, n, r) => pp(e, t, n, r);
});
function _1(e, t = {}) {
	return /* @__PURE__ */ function(e, t, n) {
		return new e({
			type: "custom",
			check: "custom",
			fn: t,
			..._(n)
		});
	}(g1, e, t);
}
function e0(e, t) {
	return new m1({
		type: "pipe",
		in: n1(e),
		out: t
	});
}
// src/estilos/tipos.ts
var U = (e, t, n, r = {}) => {
	let { pedeImagem: i, ...a } = r, o = n.split(", ").map((e) => {
		let [t, n] = e.split("=");
		return {
			id: t,
			nome: n,
			...i === t ? { pedeImagem: !0 } : {}
		};
	});
	return {
		id: e,
		rotulo: t,
		tipo: "escolha",
		valores: o,
		padrao: o[0].id,
		efeito: "imediato",
		...a
	};
}, 
// src/estilos/poster-editorial.ts
t0 = [
	{
		fundo: "tinta",
		entrada: "subir-desfoque",
		curva: "expo.out",
		forma: "circulo",
		cor: "destaque",
		tam: 880,
		dx: 30,
		dy: 30,
		ix: 550,
		rot: -4
	},
	{
		fundo: "papel",
		entrada: "girar-queda",
		curva: "back.out",
		forma: "quadrado",
		cor: "destaque",
		tam: 720,
		dx: 150,
		dy: 50,
		ix: 540,
		rot: 0
	},
	{
		fundo: "destaque",
		entrada: "impacto",
		curva: "expo.out",
		forma: "arco",
		cor: "tinta",
		tam: 800,
		dx: 0,
		dy: 40,
		ix: 560,
		rot: 4
	},
	{
		fundo: "tinta",
		entrada: "deslizar",
		curva: "expo.out",
		forma: "raios",
		cor: "destaque",
		tam: 860,
		dx: 0,
		dy: 0,
		ix: 540,
		rot: 0
	},
	{
		fundo: "papel",
		entrada: "subir-desfoque",
		curva: "back.out",
		forma: "arco",
		cor: "destaque",
		tam: 780,
		dx: -40,
		dy: 40,
		ix: 520,
		rot: -3
	},
	{
		fundo: "destaque",
		entrada: "girar-queda",
		curva: "back.out",
		forma: "circulo",
		cor: "papel",
		tam: 820,
		dx: 0,
		dy: -10,
		ix: 540,
		rot: 3
	}
], n0 = (e) => t0[e.i % t0.length], r0 = (e) => {
	let t = n0(e).cor, n = e.c.fundo;
	return t === n || e.contraste(e.cor(t), e.cor(n)) < 1.6 ? [
		"destaque",
		"papel",
		"tinta"
	].find((t) => t !== n && e.contraste(e.cor(t), e.cor(n)) >= 1.6) ?? "tinta" : t;
}, i0 = {
	id: "poster-editorial",
	nome: "Pôster editorial",
	como: "Um pôster por frase, com zoom lento e corte na voz",
	bom: "Marca pessoal, reflexão, moda",
	grupo: "Marcar",
	pronto: !0,
	fontes: "big-shoulders+newsreader",
	trilha: "suingue",
	desenhoPadrao: "foto-pb-grao",
	desenhosRecomendados: [
		"foto-pb-grao",
		"duotone",
		"halftone",
		"foto-realista"
	],
	opcoes: [
		U("composicao", "Composição", "atras=Atrás da pessoa, em-cima=Em cima, embaixo=Embaixo, tela-cheia=Tela cheia"),
		U("zoom", "Zoom", "aproximar=Aproximar, afastar=Afastar, alternar=Alternar, parado=Parado"),
		U("grao", "Grão", "leve=Leve, sem=Sem, forte=Forte"),
		U("cor-de-fundo", "Cor de fundo", "alternada=Alternada por pôster, uma=Uma só"),
		U("troca", "Troca", "corte=Corte seco, piscada=Piscada, deslizar=Deslizar")
	],
	base: (e) => {
		let t = n0(e), { c: n } = e;
		n.fantasma = "", n.textura = "nenhuma", n.luz = 0, n.particulas = "nenhuma", n.texto.realce = "nenhum", n.movimento = {
			...n.movimento,
			entrada: t.entrada,
			curva: t.curva,
			intensidade: 1,
			velocidade: 1,
			atraso: 80,
			direcao: "auto"
		}, n.imagem && (n.imagem.rotacao = t.rot);
	},
	regras: {
		composicao: (e, t) => {
			let { c: n } = e, r = n0(e), i = n.imagem, a = e.letras, o = (t) => {
				n.forma = {
					tipo: e.ultima ? "raios" : r.forma,
					cor: r0(e),
					tamanho: Math.round(r.tam * t),
					dx: r.dx,
					dy: r.dy
				};
			};
			if (n.texto.x = 60, n.texto.largura = 960, n.texto.tamanho = 1, n.texto.modo = "padrao", n.ordem = [], i && (i.cobrir = !1, i.veu = 0), !i) n.forma.tipo = "nenhuma", Object.assign(n.texto, {
				modo: "gigante",
				...t === "embaixo" ? {
					y: 760,
					alturaMax: 660
				} : t === "tela-cheia" ? {
					y: 330,
					alturaMax: 1080
				} : {
					y: t === "em-cima" ? 374 : 480,
					alturaMax: 760
				}
			});
			else {
				if (t === "em-cima") Object.assign(n.texto, {
					y: 374,
					alturaMax: a <= 8 ? 400 : a <= 18 ? 480 : 560
				}), Object.assign(i, {
					x: r.ix,
					y: !a && !n.texto.linha ? 1e3 : a <= 8 ? 1290 : a <= 18 ? 1420 : 1490,
					escala: a > 18 ? .84 : .94
				}), o(a > 18 ? .88 : a > 8 ? .94 : 1);
				else if (t === "embaixo") Object.assign(n.texto, {
					y: a <= 8 ? 1080 : 1030,
					alturaMax: a <= 8 ? 360 : 440
				}), Object.assign(i, {
					x: r.ix,
					y: 650,
					escala: .8
				}), o(.78), n.forma.dy = 0, n.ordem = [
					"etiqueta",
					"forma",
					"imagem",
					"texto"
				];
				else if (t === "tela-cheia") {
					Object.assign(i, {
						x: 540,
						y: 960,
						escala: 1,
						cobrir: !0,
						veu: .85,
						rotacao: 0
					}), n.forma.tipo = "nenhuma";
					let e = a <= 8 ? 400 : 500;
					Object.assign(n.texto, {
						modo: "gigante",
						y: 1500 - e - (n.texto.linha ? 116 : 0),
						alturaMax: e
					});
				} else Object.assign(n.texto, {
					modo: "gigante",
					y: 350,
					alturaMax: n.texto.destaque.includes(" ") ? 600 : 640
				}), Object.assign(i, {
					x: r.ix,
					y: 1480,
					escala: 1.1
				}), o(.92), n.forma.dy = 60, n.ordem = [
					"forma",
					"texto",
					"imagem"
				];
				t !== "tela-cheia" && (i.rotacao = r.rot);
			}
		},
		zoom: (e, t) => {
			let n = t === "alternar" ? e.i % 2 ? "afastar" : "aproximar" : t;
			e.c.camera = {
				tipo: n === "parado" ? "nenhuma" : n,
				intensidade: 1.1
			};
		},
		grao: (e, t) => {
			e.r.estilo.grao = {
				sem: 0,
				leve: .4,
				forte: 1
			}[t];
		},
		"cor-de-fundo": (e, t) => {
			e.c.fundo = t === "uma" ? "papel" : n0(e).fundo, e.c.forma.tipo !== "nenhuma" && (e.c.forma.cor = r0(e));
		},
		troca: (e, t) => {
			e.c.transicao = e.primeira ? {
				tipo: "corte",
				duracao: .4
			} : {
				tipo: t,
				duracao: t === "piscada" ? .25 : .45
			};
		}
	}
}, 
// src/estilos/tipografia-animada.ts
a0 = [
	"destaque",
	"tinta",
	"papel",
	"tinta"
], o0 = [
	"pontos",
	"linhas",
	"quadriculado",
	"raios"
], s0 = [
	"crescer",
	"girar-queda",
	"deslizar",
	"impacto"
], c0 = (e) => e.desenho === "texto-formas" || !e.c.imagem;
function l0(e) {
	let { c: t } = e, n = e.opcoes.tamanho, r = !!t.imagem?.cobrir, i = !c0(e) && !r;
	t.texto.x = 60, t.texto.largura = 960, t.texto.tamanho = n === "discreto" ? .55 : 1, t.texto.alturaMax = n === "discreto" ? i ? 700 : 800 : n === "tela-cheia" ? i ? 860 : 1130 : i ? 520 : 700, t.texto.y = n === "tela-cheia" ? 330 : i ? 374 : n === "discreto" ? 700 : 560, t.imagem && !r && Object.assign(t.imagem, {
		x: 540,
		y: n === "tela-cheia" ? 1540 : 1440,
		escala: n === "tela-cheia" ? .62 : .8,
		rotacao: e.i % 2 ? 5 : -5
	});
}
function u0(e) {
	if (e.limpar("for"), e.desenho !== "texto-formas") return;
	let t = e.opcoes.tamanho === "tela-cheia", n = (n) => e.item("for", {
		tipo: "forma",
		som: "nenhum",
		...n,
		...t ? { y: Math.max(1500 + n.altura * .42, 1700) } : {}
	}), r = (t) => {
		let n = [
			"destaque",
			"papel",
			"tinta"
		].filter((t) => t !== e.c.fundo && e.contraste(e.cor(t), e.cor(e.c.fundo)) >= 1.5);
		return n[t % n.length] ?? "tinta";
	}, i = {
		tipo: "girar",
		intensidade: .5
	}, a = {
		tipo: "flutuar",
		intensidade: 1.2
	}, o = (e) => ({
		tipo: e,
		duracao: .7,
		curva: "back.out"
	});
	switch (e.i % 4) {
		case 0:
			n({
				forma: "circulo",
				x: 900,
				y: 1560,
				largura: 520,
				altura: 520,
				cor: r(0),
				entrada: o("crescer"),
				enfase: { tipo: "pulsar" }
			}), n({
				forma: "linha",
				x: 250,
				y: 1610,
				largura: 420,
				altura: 26,
				cor: r(1),
				rotacao: -18,
				entrada: o("deslizar")
			});
			break;
		case 1:
			n({
				forma: "triangulo",
				x: 210,
				y: 1620,
				largura: 520,
				altura: 460,
				cor: r(0),
				entrada: o("subir-desfoque"),
				enfase: a
			}), n({
				forma: "anel",
				x: 880,
				y: 1560,
				largura: 300,
				altura: 300,
				cor: r(1),
				entrada: o("crescer"),
				enfase: i
			});
			break;
		case 2:
			n({
				forma: "arco",
				x: 800,
				y: 1700,
				largura: 620,
				altura: 620,
				cor: r(0),
				entrada: o("subir-desfoque")
			}), n({
				forma: "estrela",
				x: 210,
				y: 1580,
				largura: 260,
				altura: 260,
				cor: r(1),
				entrada: o("girar-queda"),
				enfase: i
			});
			break;
		default: n({
			forma: "raios",
			x: 540,
			y: 1720,
			largura: 820,
			altura: 820,
			cor: r(0),
			entrada: o("crescer")
		}), n({
			forma: "quadrado",
			x: 960,
			y: 1420,
			largura: 170,
			altura: 170,
			cor: r(1),
			rotacao: 20,
			entrada: o("deslizar"),
			enfase: i
		});
	}
	e.c.ordem = [...e.c.itens.filter((e) => e.id.startsWith("e-for")).map((e) => e.id), "texto"];
}
var d0 = {
	id: "tipografia-animada",
	nome: "Tipografia animada",
	como: "A palavra é o elemento principal",
	bom: "Frases, ganchos, anúncios, vagas, eventos",
	grupo: "Marcar",
	pronto: !0,
	fontes: "anybody+rethink-sans",
	trilha: "pulso",
	desenhoPadrao: "texto-formas",
	desenhosRecomendados: [
		"texto-formas",
		"foto-pb-grao",
		"duotone",
		"rabisco"
	],
	opcoes: [
		U("entrada", "Entrada", "palavra=Palavra por palavra, letra=Letra por letra, bloco=Bloco, maquina=Máquina de escrever"),
		U("movimento", "Movimento", "elastico=Elástico, suave=Suave, batida=Batida, corte=Corte seco"),
		U("tamanho", "Tamanho", "grande=Grande, discreto=Discreto, tela-cheia=Tela cheia"),
		U("destaque", "Destaque", "cor=Cor, tamanho=Tamanho, caixa=Caixa, sublinhado=Sublinhado"),
		U("fundo", "Fundo", "troca=Troca por frase, unica=Cor única, textura=Textura, foto=Foto", { pedeImagem: "foto" })
	],
	base: (e) => {
		let { c: t } = e;
		t.forma.tipo = "nenhuma", t.luz = 0, t.particulas = "nenhuma", t.ordem = [], t.partes.imagem.oculto = e.desenho === "texto-formas", e.r.estilo.grao = .25;
	},
	regras: {
		entrada: (e, t) => {
			e.c.texto.modo = t, e.c.movimento.atraso = t === "letra" ? 110 : 90;
		},
		movimento: (e, t) => {
			let n = e.c.movimento, r = e.c.texto, i = (t, n) => {
				e.c.transicao = e.primeira ? {
					tipo: "corte",
					duracao: .4
				} : {
					tipo: t,
					duracao: n
				};
			}, a = (t, n) => {
				e.c.camera = {
					tipo: t,
					intensidade: n
				};
			};
			n.direcao = "auto", t === "suave" ? (Object.assign(n, {
				entrada: "subir-desfoque",
				curva: "cubic.out",
				intensidade: .6,
				velocidade: .65
			}), Object.assign(r, {
				pulso: 0,
				balanco: .8
			}), i("zoom-desfoque", .5), a("aproximar", .7)) : t === "batida" ? (Object.assign(n, {
				entrada: "impacto",
				curva: "expo.out",
				intensidade: 1.3,
				velocidade: 1.6
			}), Object.assign(r, {
				pulso: 2.6,
				balanco: 0
			}), i("chicote", .3), a("tremor", .8)) : t === "corte" ? (Object.assign(n, {
				entrada: "nenhuma",
				curva: "linear",
				intensidade: 1,
				velocidade: 1
			}), Object.assign(r, {
				pulso: 0,
				balanco: 0
			}), i("corte", .4), a("nenhuma", 1)) : (Object.assign(n, {
				entrada: s0[e.i % 4],
				curva: "elastica",
				intensidade: 1,
				velocidade: .62
			}), Object.assign(r, {
				pulso: 1,
				balanco: 1
			}), i("varrer-cima", .4), a(e.i % 2 ? "deslocar" : "aproximar", .7));
		},
		fundo: (e, t) => {
			let { c: n } = e, r = t === "foto" && !c0(e);
			n.textura = t === "textura" ? o0[e.i % 4] : "nenhuma", n.fantasma = t === "troca" ? (e.c.texto.destaque.split(/\s+/).sort((e, t) => t.length - e.length)[0] ?? "").replace(/[.,!?:;]/g, "").slice(0, 14) : "", n.fundo = t === "troca" ? a0[e.i % 4] : t === "textura" ? e.i % 2 ? "papel" : "destaque" : "tinta", n.imagem && (n.imagem.cobrir = r, n.imagem.veu = r ? .85 : 0, r && Object.assign(n.imagem, {
				x: 540,
				y: 960,
				escala: 1,
				rotacao: 0
			}), n.ordem = r ? [
				"imagem",
				"forma",
				"texto"
			] : []), l0(e), u0(e);
		},
		tamanho: (e) => {
			l0(e), u0(e);
		},
		destaque: (e, t) => {
			e.c.texto.realce = t;
		}
	},
	aoDesenhar: (e) => {
		e.c.partes.imagem.oculto = e.desenho === "texto-formas", e.desenho === "texto-formas" && e.c.imagem && (e.c.imagem.cobrir = !1);
	}
}, 
// src/estilos/colagem-grafica.ts
f0 = [
	"girar-queda",
	"deslizar",
	"girar-queda",
	"crescer"
], p0 = [
	"quadrado",
	"circulo",
	"arco",
	"circulo"
], m0 = [
	"destaque",
	"extra1",
	"papel",
	"extra2"
], h0 = (e, t) => {
	let n = ((e) => [
		"destaque",
		"papel",
		"tinta",
		...e.opcoes.visual === "pop" ? ["extra1", "extra2"] : []
	].filter((t) => t !== e.c.fundo && e.contraste(e.cor(t), e.cor(e.c.fundo)) >= 1.35))(e);
	return n[(t + e.i) % n.length] ?? "papel";
}, g0 = (e, t) => e.imagens[t % Math.max(1, e.imagens.length)], _0 = (e) => e.letras > 9 && e.c.texto.destaque.includes(" ") ? 1340 : 1230, ev = (e) => {
	let { c: t } = e, n = (e) => t.itens.filter(e).map((e) => e.id), r = (e) => e.id.startsWith("e-org"), i = (e) => r(e) && e.tipo === "forma" && e.enfase.tipo !== "orbitar";
	t.ordem = [
		"forma",
		...n(i),
		"imagem",
		...n((e) => r(e) && !i(e)),
		"texto",
		...n((e) => e.id.startsWith("e-rab"))
	];
};
function tv(e, t) {
	let { c: n } = e, r = n.imagem, i = _0(e), a = e.sorte, o = (t) => e.item("org", {
		tipo: "forma",
		som: "nenhum",
		profundidade: .8,
		...t
	}), s = (t, n) => {
		t && e.item("org", {
			tipo: "imagem",
			arquivo: t,
			som: "nenhum",
			profundidade: 1,
			tratamento: r?.tratamento ?? "halftone",
			ponto: r?.ponto ?? 12,
			contorno: r?.contorno ?? 12,
			...n
		});
	}, c = (e, t = 0) => ({
		tipo: e,
		duracao: .6,
		curva: "back.out",
		intensidade: .8 + t
	});
	e.limpar("org"), n.ordem = [], n.forma = {
		tipo: "nenhuma",
		cor: h0(e, 0),
		tamanho: 800,
		dx: 0,
		dy: 0
	}, r && (r.cobrir = !1, r.veu = 0, r.recorte = {
		topo: 0,
		base: 0,
		esq: 0,
		dir: 0
	}), n.partes.imagem.oculto = !1, Object.assign(n.texto, {
		x: 60,
		largura: 960,
		tamanho: 1,
		y: r ? 374 : 480,
		alturaMax: r ? e.letras <= 8 ? 340 : e.letras <= 18 ? 430 : 520 : 760,
		modo: "padrao"
	});
	let l = (e, t, n, i) => {
		r && Object.assign(r, {
			x: e,
			y: t,
			escala: n,
			rotacao: i
		});
	}, u = e.i % 2 ? 1 : -1;
	if (t === "central") l(540, i + 90, 1.08, u * 4), n.forma = {
		tipo: p0[e.i % 4],
		cor: h0(e, 0),
		tamanho: 940,
		dx: u * 30,
		dy: 10
	};
	else if (t === "espalhada") l(540 + u * 170, i + 40, .74, u * 9), o({
		forma: "quadrado",
		x: 540 - u * 260,
		y: i + 260,
		largura: 520,
		altura: 430,
		cor: h0(e, 0),
		rotacao: u * -14,
		entrada: c("deslizar")
	}), o({
		forma: "circulo",
		x: 540 + u * 330,
		y: i + 430,
		largura: 330,
		altura: 330,
		cor: h0(e, 1),
		entrada: c("crescer")
	}), s(g0(e, 1), {
		x: 540 - u * 280,
		y: i + 270,
		escala: .46,
		rotacao: u * -16,
		entrada: c("girar-queda"),
		inicio: .25,
		enfase: {
			tipo: "flutuar",
			intensidade: .7
		}
	}), s(g0(e, 2), {
		x: 540 + u * 330,
		y: i + 440,
		escala: .34,
		rotacao: u * 14,
		entrada: c("girar-queda"),
		inicio: .4,
		enfase: {
			tipo: "balancar",
			intensidade: .7
		}
	});
	else if (t === "grade") {
		let t = i - 130, n = [
			[295, t],
			[785, t],
			[295, t + 456],
			[785, t + 456]
		];
		n.forEach(([t, n], r) => o({
			forma: "quadrado",
			x: t,
			y: n,
			largura: 462,
			altura: 430,
			cor: h0(e, r),
			rotacao: (a(r) - .5) * 5,
			entrada: c(r % 2 ? "deslizar" : "girar-queda"),
			inicio: .05 + r * .09,
			profundidade: .7
		}));
		let r = e.i % 4, d = 0;
		l(n[r][0], n[r][1], .44, u * 3), n.forEach(([t, n], i) => {
			i !== r && s(g0(e, i === (r + 2) % 4 ? 0 : ++d), {
				x: t,
				y: n,
				escala: i === (r + 2) % 4 ? .62 : .4,
				rotacao: (a(i + 9) - .5) * 16,
				entrada: c("crescer"),
				inicio: .15 + i * .1,
				...i === (r + 2) % 4 ? { recorte: {
					topo: .1,
					base: .32,
					esq: .12,
					dir: .18
				} } : {}
			});
		});
	} else {
		let t = i + 110;
		l(540, t, .8, u * 4), n.forma = {
			tipo: "circulo",
			cor: h0(e, 0),
			tamanho: 700,
			dx: 0,
			dy: 0
		};
		for (let n = 0; n < 5; n++) {
			let r = n / 5 * Math.PI * 2 + e.i * .7, i = {
				x: 540 + Math.cos(r) * 430,
				y: t + Math.sin(r) * 430,
				enfase: {
					tipo: "orbitar",
					intensidade: 1,
					velocidade: 1
				},
				inicio: .15 + n * .08,
				rotacao: (a(n) - .5) * 40
			};
			n % 2 == 0 ? s(g0(e, 1 + n / 2), {
				...i,
				escala: .27,
				entrada: c("crescer")
			}) : o({
				...i,
				forma: n === 1 ? "estrela" : "circulo",
				largura: 170,
				altura: 170,
				cor: h0(e, n),
				entrada: c("crescer"),
				profundidade: 1
			});
		}
	}
}
function nv(e, t) {
	e.limpar("rab");
	let n = t === "sem" ? 0 : t === "poucos" ? 3 : 9, r = _0(e), { c: i } = e, a = e.cor(i.fundo), o = [
		"destaque",
		"papel",
		"tinta"
	].filter((t) => e.contraste(e.cor(t), a) >= 2), s = o[0] ?? "papel", c = o[1] ?? s, l = e.i % 2 ? 1 : -1;
	[
		[
			"seta-mao",
			540 - l * 385,
			r - 150,
			230,
			190,
			l < 0 ? 180 : 0,
			c
		],
		[
			"raios-mao",
			540 + l * 350,
			r - 170,
			210,
			210,
			0,
			s
		],
		[
			"espiral",
			540 - l * 370,
			r + 470,
			200,
			200,
			0,
			c
		],
		[
			"circulo-mao",
			540,
			r + 110,
			1010,
			960,
			0,
			s
		],
		[
			"estrela-mao",
			540 + l * 400,
			r + 420,
			170,
			170,
			12,
			c
		],
		[
			"ziguezague",
			540,
			r + 590,
			560,
			90,
			l * 3,
			s
		],
		[
			"xis-mao",
			540 - l * 430,
			r + 160,
			120,
			120,
			0,
			s
		],
		[
			"coracao-mao",
			540 + l * 430,
			r + 120,
			130,
			120,
			l * 12,
			c
		],
		[
			"rabisco",
			540 + l * 230,
			r + 560,
			300,
			130,
			0,
			c
		]
	].slice(0, n).forEach(([t, n, r, i, a, o, s], c) => e.item("rab", {
		tipo: "forma",
		forma: t,
		x: n,
		y: r,
		largura: i,
		altura: a,
		rotacao: o,
		cor: s,
		som: "nenhum",
		inicio: .45 + c * .12,
		entrada: {
			tipo: "tracar",
			duracao: .55,
			curva: "cubic.out"
		},
		profundidade: 1
	})), ev(e);
}
var rv = {
	id: "colagem-grafica",
	nome: "Colagem gráfica",
	como: "Tipografia forte e peças que giram, orbitam e se sobrepõem",
	bom: "Moda, beleza, cultura, marcas com atitude",
	grupo: "Marcar",
	pronto: !0,
	fontes: "bagel-fat-one+familjen-grotesk",
	trilha: "suingue",
	desenhoPadrao: "halftone",
	desenhosRecomendados: [
		"halftone",
		"colagem-recortada",
		"risografia",
		"papel-camadas",
		"gravura-antiga"
	],
	opcoes: [
		U("visual", "Visual", "pop=Colorido pop, escuro=Escuro com brilho, claro=Claro em papel"),
		U("composicao", "Composição", "orbita=Em órbita, central=Central, espalhada=Espalhada, grade=Em grade"),
		U("bordas", "Bordas", "tesoura=Tesoura, limpo=Corte limpo, rasgado=Papel rasgado"),
		U("rabiscos", "Rabiscos por cima", "poucos=Poucos, sem=Sem, muitos=Muitos"),
		U("sombra", "Sombra", "leve=Leve, sem=Sem, levantado=Papel levantado")
	],
	base: (e) => {
		let { c: t } = e;
		t.fantasma = "", t.texto.realce = "nenhum", e.r.estilo.grao = .4, t.movimento = {
			...t.movimento,
			entrada: f0[e.i % 4],
			curva: "back.out",
			intensidade: 1,
			velocidade: 1,
			atraso: 80,
			direcao: "auto"
		}, t.camera = {
			tipo: e.i % 2 ? "aproximar" : "deslocar",
			intensidade: .6
		}, t.transicao = e.primeira || e.i % 3 == 1 ? {
			tipo: "corte",
			duracao: .4
		} : {
			tipo: e.i % 3 == 2 ? "rasgo" : "varrer-cima",
			duracao: .42
		};
	},
	regras: {
		visual: (e, t) => {
			let { c: n } = e;
			n.fundo = t === "escuro" ? "tinta" : t === "claro" ? "papel" : m0[e.i % 4], n.luz = +(t === "escuro"), n.particulas = t === "escuro" ? "brilhos" : "nenhuma", n.textura = t === "pop" ? [
				"raios",
				"pontos",
				"linhas",
				"pontos"
			][e.i % 4] : t === "claro" ? e.i % 2 ? "quadriculado" : "papel" : "nenhuma", tv(e, e.opcoes.composicao), nv(e, e.opcoes.rabiscos);
		},
		composicao: (e, t) => {
			tv(e, t), nv(e, e.opcoes.rabiscos);
		},
		bordas: (e, t) => {
			e.r.estilo.bordas = t;
			let n = t === "limpo" ? 0 : t === "rasgado" ? 20 : 15;
			e.c.imagem && (e.c.imagem.contorno = n);
			for (let t of e.c.itens) t.tipo === "imagem" && t.id.startsWith("e-org") && (t.contorno = n);
		},
		rabiscos: (e, t) => nv(e, t),
		sombra: (e, t) => {
			e.r.estilo.sombra = {
				sem: 0,
				leve: 1,
				levantado: 2
			}[t];
		}
	}
}, iv = {
	id: "explicativo-editorial",
	nome: "Explicativo editorial",
	como: "Recortes de foto, setas e marca-texto ilustram cada frase",
	bom: "Temas, notícias, curiosidades, finanças",
	grupo: "Explicar",
	pronto: !1,
	desenhoPadrao: "recorte-editorial",
	desenhosRecomendados: [
		"recorte-editorial",
		"colagem-recortada",
		"halftone",
		"gravura-antiga"
	],
	opcoes: [
		{
			id: "fundo",
			rotulo: "Fundo",
			tipo: "escolha",
			valores: [
				{
					id: "papel-claro",
					nome: "Papel claro"
				},
				{
					id: "papel-pardo",
					nome: "Papel pardo"
				},
				{
					id: "jornal",
					nome: "Jornal"
				},
				{
					id: "cor-chapada",
					nome: "Cor chapada"
				},
				{
					id: "quadriculado",
					nome: "Quadriculado"
				}
			],
			padrao: "papel-claro",
			efeito: "imediato"
		},
		{
			id: "destaques",
			rotulo: "Destaques",
			tipo: "escolha",
			valores: [
				{
					id: "marca-texto",
					nome: "Marca-texto"
				},
				{
					id: "circulo-a-mao",
					nome: "Círculo à mão"
				},
				{
					id: "setas",
					nome: "Setas"
				},
				{
					id: "sublinhado",
					nome: "Sublinhado"
				}
			],
			padrao: "marca-texto",
			efeito: "imediato"
		},
		{
			id: "cor-de-destaque",
			rotulo: "Cor de destaque",
			tipo: "cor",
			valores: [],
			padrao: "destaque",
			efeito: "imediato"
		},
		{
			id: "elementos-extras",
			rotulo: "Elementos extras",
			tipo: "escolha",
			valores: [
				{
					id: "mapa",
					nome: "Mapa"
				},
				{
					id: "grafico",
					nome: "Gráfico"
				},
				{
					id: "documento",
					nome: "Documento"
				},
				{
					id: "linha-do-tempo",
					nome: "Linha do tempo"
				}
			],
			padrao: "mapa",
			efeito: "novo-roteiro"
		},
		{
			id: "textura",
			rotulo: "Textura",
			tipo: "escolha",
			valores: [
				{
					id: "impressa",
					nome: "Impressa"
				},
				{
					id: "limpa",
					nome: "Limpa"
				},
				{
					id: "tela-antiga",
					nome: "Tela antiga"
				}
			],
			padrao: "impressa",
			efeito: "imediato"
		}
	]
}, av = {
	id: "documentario-25d",
	nome: "Documentário cinematográfico 2.5D",
	como: "Foto em camadas, com luz de cena e câmera passeando",
	bom: "História, arte, biografias, mistério",
	grupo: "Contar",
	pronto: !1,
	desenhoPadrao: "foto-realista",
	desenhosRecomendados: [
		"foto-realista",
		"foto-pb-grao",
		"tinta-oleo",
		"gravura-antiga"
	],
	opcoes: [
		{
			id: "clima",
			rotulo: "Clima",
			tipo: "escolha",
			valores: [
				{
					id: "misterioso",
					nome: "Misterioso"
				},
				{
					id: "emocionante",
					nome: "Emocionante"
				},
				{
					id: "solene",
					nome: "Solene"
				},
				{
					id: "nostalgico",
					nome: "Nostálgico"
				}
			],
			padrao: "misterioso",
			efeito: "imediato"
		},
		{
			id: "luz",
			rotulo: "Luz",
			tipo: "escolha",
			valores: [
				{
					id: "foco-de-galeria",
					nome: "Foco de galeria"
				},
				{
					id: "janela",
					nome: "Janela"
				},
				{
					id: "noite",
					nome: "Noite"
				},
				{
					id: "luz-de-vela",
					nome: "Luz de vela"
				}
			],
			padrao: "foco-de-galeria",
			efeito: "imediato"
		},
		{
			id: "camera",
			rotulo: "Câmera",
			tipo: "escolha",
			valores: [
				{
					id: "aproximar",
					nome: "Aproximar"
				},
				{
					id: "afastar",
					nome: "Afastar"
				},
				{
					id: "lateral",
					nome: "Lateral"
				},
				{
					id: "sobrevoo",
					nome: "Sobrevoo"
				}
			],
			padrao: "aproximar",
			efeito: "imediato"
		},
		{
			id: "elementos",
			rotulo: "Elementos",
			tipo: "escolha",
			valores: [
				{
					id: "poeira-no-ar",
					nome: "Poeira no ar"
				},
				{
					id: "fotos-antigas",
					nome: "Fotos antigas"
				},
				{
					id: "papel-rasgado",
					nome: "Papel rasgado"
				},
				{
					id: "molduras",
					nome: "Molduras"
				}
			],
			padrao: "poeira-no-ar",
			efeito: "imediato"
		},
		{
			id: "profundidade",
			rotulo: "Profundidade",
			tipo: "escolha",
			valores: [
				{
					id: "media",
					nome: "Média"
				},
				{
					id: "suave",
					nome: "Suave"
				},
				{
					id: "forte",
					nome: "Forte"
				}
			],
			padrao: "media",
			efeito: "imediato"
		}
	]
}, ov = {
	id: "produto-camadas",
	nome: "Produto em camadas",
	como: "O produto se desmonta e remonta, com etiqueta em cada parte",
	bom: "Comida, cosméticos, eletrônicos, roupas",
	grupo: "Vender",
	pronto: !1,
	desenhoPadrao: "foto-realista",
	desenhosRecomendados: [
		"foto-realista",
		"3d-fofo",
		"massinha",
		"cor-chapada"
	],
	opcoes: [
		{
			id: "movimento",
			rotulo: "Movimento",
			tipo: "escolha",
			valores: [
				{
					id: "desmontar",
					nome: "Desmontar"
				},
				{
					id: "montar",
					nome: "Montar"
				},
				{
					id: "cair-em-camadas",
					nome: "Cair em camadas"
				},
				{
					id: "girar",
					nome: "Girar"
				}
			],
			padrao: "desmontar",
			efeito: "imediato"
		},
		{
			id: "quantidade-de-camadas",
			rotulo: "Quantidade de camadas",
			tipo: "escolha",
			valores: [
				{
					id: "6",
					nome: "6"
				},
				{
					id: "3",
					nome: "3"
				},
				{
					id: "4",
					nome: "4"
				},
				{
					id: "5",
					nome: "5"
				},
				{
					id: "7",
					nome: "7"
				},
				{
					id: "8",
					nome: "8"
				}
			],
			padrao: "6",
			efeito: "imediato"
		},
		{
			id: "etiquetas",
			rotulo: "Etiquetas",
			tipo: "escolha",
			valores: [
				{
					id: "nome",
					nome: "Nome"
				},
				{
					id: "beneficio",
					nome: "Benefício"
				},
				{
					id: "numero",
					nome: "Número"
				},
				{
					id: "preco",
					nome: "Preço"
				},
				{
					id: "sem-etiqueta",
					nome: "Sem etiqueta"
				}
			],
			padrao: "nome",
			efeito: "imediato"
		},
		{
			id: "fundo",
			rotulo: "Fundo",
			tipo: "escolha",
			valores: [
				{
					id: "circulo-atras",
					nome: "Círculo atrás"
				},
				{
					id: "cor-unica",
					nome: "Cor única"
				},
				{
					id: "duas-cores",
					nome: "Duas cores"
				},
				{
					id: "raios",
					nome: "Raios"
				}
			],
			padrao: "circulo-atras",
			efeito: "imediato"
		},
		{
			id: "detalhes",
			rotulo: "Detalhes",
			tipo: "escolha",
			valores: [
				{
					id: "ingredientes-voando",
					nome: "Ingredientes voando"
				},
				{
					id: "respingos",
					nome: "Respingos"
				},
				{
					id: "fumaca",
					nome: "Fumaça"
				},
				{
					id: "brilho",
					nome: "Brilho"
				}
			],
			padrao: "ingredientes-voando",
			efeito: "imediato"
		}
	]
}, sv = {
	id: "mascote-apresentador",
	nome: "Mascote apresentador",
	como: "O mascote mostra o produto e conduz a fala",
	bom: "Comércio local, comida, marcas infantis",
	grupo: "Vender",
	pronto: !1,
	desenhoPadrao: "3d-fofo",
	desenhosRecomendados: [
		"3d-fofo",
		"cartoon",
		"cartoon-retro",
		"massinha"
	],
	opcoes: [
		{
			id: "mascote",
			rotulo: "Mascote",
			tipo: "escolha",
			valores: [{
				id: "usar-um-salvo",
				nome: "Usar um salvo"
			}, {
				id: "criar-novo",
				nome: "Criar novo"
			}],
			padrao: "usar-um-salvo",
			efeito: "novas-imagens"
		},
		{
			id: "personalidade",
			rotulo: "Personalidade",
			tipo: "escolha",
			valores: [
				{
					id: "engracado",
					nome: "Engraçado"
				},
				{
					id: "simpatico",
					nome: "Simpático"
				},
				{
					id: "exagerado",
					nome: "Exagerado"
				},
				{
					id: "serio",
					nome: "Sério"
				}
			],
			padrao: "engracado",
			efeito: "imediato"
		},
		{
			id: "produto",
			rotulo: "Produto",
			tipo: "escolha",
			valores: [{
				id: "foto-real",
				nome: "Foto real"
			}, {
				id: "mesmo-desenho-do-mascote",
				nome: "Mesmo desenho do mascote"
			}],
			padrao: "foto-real",
			efeito: "novas-imagens"
		},
		{
			id: "fundo",
			rotulo: "Fundo",
			tipo: "escolha",
			valores: [
				{
					id: "raios",
					nome: "Raios"
				},
				{
					id: "cor-chapada",
					nome: "Cor chapada"
				},
				{
					id: "cenario",
					nome: "Cenário"
				},
				{
					id: "loja",
					nome: "Loja"
				}
			],
			padrao: "raios",
			efeito: "imediato"
		},
		{
			id: "fala",
			rotulo: "Fala",
			tipo: "escolha",
			valores: [
				{
					id: "balao-de-texto",
					nome: "Balão de texto"
				},
				{
					id: "voz-do-mascote",
					nome: "Voz do mascote"
				},
				{
					id: "narracao",
					nome: "Narração"
				}
			],
			padrao: "balao-de-texto",
			efeito: "imediato"
		}
	]
}, cv = {
	id: "narrativa-cinematografica",
	nome: "Narrativa cinematográfica",
	como: "História com clima, suspense e luz de cinema",
	bom: "Segurança, saúde, seguros, imóveis",
	grupo: "Contar",
	pronto: !1,
	desenhoPadrao: "foto-cinematografica",
	desenhosRecomendados: [
		"foto-cinematografica",
		"foto-realista",
		"quadrinhos",
		"tinta-oleo"
	],
	opcoes: [
		{
			id: "genero",
			rotulo: "Gênero",
			tipo: "escolha",
			valores: [
				{
					id: "suspense",
					nome: "Suspense"
				},
				{
					id: "emocao",
					nome: "Emoção"
				},
				{
					id: "superacao",
					nome: "Superação"
				},
				{
					id: "humor",
					nome: "Humor"
				}
			],
			padrao: "suspense",
			efeito: "novo-roteiro"
		},
		{
			id: "cores",
			rotulo: "Cores",
			tipo: "escolha",
			valores: [
				{
					id: "laranja-e-azul",
					nome: "Laranja e azul"
				},
				{
					id: "frio",
					nome: "Frio"
				},
				{
					id: "quente",
					nome: "Quente"
				},
				{
					id: "preto-e-branco",
					nome: "Preto e branco"
				}
			],
			padrao: "laranja-e-azul",
			efeito: "imediato"
		},
		{
			id: "elementos",
			rotulo: "Elementos",
			tipo: "escolha",
			valores: [
				{
					id: "chuva",
					nome: "Chuva"
				},
				{
					id: "relogio",
					nome: "Relógio"
				},
				{
					id: "camera-de-seguranca",
					nome: "Câmera de segurança"
				},
				{
					id: "mensagem-de-celular",
					nome: "Mensagem de celular"
				}
			],
			padrao: "chuva",
			efeito: "imediato"
		},
		{
			id: "ritmo",
			rotulo: "Ritmo",
			tipo: "escolha",
			valores: [
				{
					id: "crescente",
					nome: "Crescente"
				},
				{
					id: "lento",
					nome: "Lento"
				},
				{
					id: "rapido",
					nome: "Rápido"
				}
			],
			padrao: "crescente",
			efeito: "imediato"
		},
		{
			id: "final",
			rotulo: "Final",
			tipo: "escolha",
			valores: [
				{
					id: "revelacao",
					nome: "Revelação"
				},
				{
					id: "produto",
					nome: "Produto"
				},
				{
					id: "frase",
					nome: "Frase"
				},
				{
					id: "logo",
					nome: "Logo"
				}
			],
			padrao: "revelacao",
			efeito: "novo-roteiro"
		}
	]
}, lv = {
	id: "apresentacao-software",
	nome: "Apresentação de software",
	como: "Telas, cursor, cliques e cartões em movimento limpo",
	bom: "Aplicativos, sites, cursos, serviços",
	grupo: "Vender",
	pronto: !1,
	desenhoPadrao: "cor-chapada",
	desenhosRecomendados: [
		"cor-chapada",
		"3d-fofo",
		"traco-simples"
	],
	opcoes: [
		{
			id: "tela",
			rotulo: "Tela",
			tipo: "escolha",
			valores: [
				{
					id: "celular",
					nome: "Celular"
				},
				{
					id: "computador",
					nome: "Computador"
				},
				{
					id: "as-duas",
					nome: "As duas"
				},
				{
					id: "so-cartoes",
					nome: "Só cartões"
				}
			],
			padrao: "celular",
			efeito: "imediato"
		},
		{
			id: "origem",
			rotulo: "Origem",
			tipo: "escolha",
			valores: [{
				id: "tela-ilustrativa",
				nome: "Tela ilustrativa"
			}, {
				id: "imagem-enviada",
				nome: "Imagem enviada"
			}],
			padrao: "tela-ilustrativa",
			efeito: "novas-imagens"
		},
		{
			id: "visual",
			rotulo: "Visual",
			tipo: "escolha",
			valores: [
				{
					id: "claro",
					nome: "Claro"
				},
				{
					id: "escuro",
					nome: "Escuro"
				},
				{
					id: "vidro",
					nome: "Vidro"
				},
				{
					id: "blocos-arredondados",
					nome: "Blocos arredondados"
				}
			],
			padrao: "claro",
			efeito: "imediato"
		},
		{
			id: "movimento",
			rotulo: "Movimento",
			tipo: "escolha",
			valores: [
				{
					id: "cursor",
					nome: "Cursor"
				},
				{
					id: "zoom-no-detalhe",
					nome: "Zoom no detalhe"
				},
				{
					id: "telas-empilhadas",
					nome: "Telas empilhadas"
				},
				{
					id: "rolagem",
					nome: "Rolagem"
				}
			],
			padrao: "cursor",
			efeito: "imediato"
		},
		{
			id: "elementos",
			rotulo: "Elementos",
			tipo: "escolha",
			valores: [
				{
					id: "graficos",
					nome: "Gráficos"
				},
				{
					id: "notificacoes",
					nome: "Notificações"
				},
				{
					id: "avaliacoes",
					nome: "Avaliações"
				},
				{
					id: "botoes",
					nome: "Botões"
				}
			],
			padrao: "graficos",
			efeito: "imediato"
		}
	]
}, uv = {
	id: "flat-motion",
	nome: "Flat motion",
	como: "Formas e ícones em movimento suave",
	bom: "Empresas, educação, saúde, processos",
	grupo: "Explicar",
	pronto: !1,
	desenhoPadrao: "cor-chapada",
	desenhosRecomendados: [
		"cor-chapada",
		"traco-simples",
		"papel-camadas",
		"risografia"
	],
	opcoes: [
		{
			id: "cenario",
			rotulo: "Cenário",
			tipo: "escolha",
			valores: [
				{
					id: "cena-completa",
					nome: "Cena completa"
				},
				{
					id: "icones-soltos",
					nome: "Ícones soltos"
				},
				{
					id: "infografico",
					nome: "Infográfico"
				}
			],
			padrao: "cena-completa",
			efeito: "imediato"
		},
		{
			id: "pessoas",
			rotulo: "Pessoas",
			tipo: "escolha",
			valores: [
				{
					id: "simples",
					nome: "Simples"
				},
				{
					id: "sem",
					nome: "Sem"
				},
				{
					id: "detalhadas",
					nome: "Detalhadas"
				}
			],
			padrao: "simples",
			efeito: "imediato"
		},
		{
			id: "formas",
			rotulo: "Formas",
			tipo: "escolha",
			valores: [
				{
					id: "arredondadas",
					nome: "Arredondadas"
				},
				{
					id: "geometricas",
					nome: "Geométricas"
				},
				{
					id: "organicas",
					nome: "Orgânicas"
				}
			],
			padrao: "arredondadas",
			efeito: "imediato"
		},
		{
			id: "transicao",
			rotulo: "Transição",
			tipo: "escolha",
			valores: [
				{
					id: "forma-que-cresce",
					nome: "Forma que cresce"
				},
				{
					id: "deslizar",
					nome: "Deslizar"
				},
				{
					id: "objeto-que-vira-outro",
					nome: "Objeto que vira outro"
				}
			],
			padrao: "forma-que-cresce",
			efeito: "imediato"
		},
		{
			id: "contorno",
			rotulo: "Contorno",
			tipo: "escolha",
			valores: [
				{
					id: "sem",
					nome: "Sem"
				},
				{
					id: "fino",
					nome: "Fino"
				},
				{
					id: "grosso",
					nome: "Grosso"
				}
			],
			padrao: "sem",
			efeito: "imediato"
		}
	]
}, dv = {
	id: "cartoon-articulado",
	nome: "Cartoon articulado",
	como: "Personagem elástico que anda, gesticula e fala",
	bom: "Humor, redes sociais, público jovem",
	grupo: "Personagens",
	pronto: !1,
	desenhoPadrao: "cartoon",
	desenhosRecomendados: [
		"cartoon",
		"quadrinhos",
		"rabisco",
		"cor-chapada",
		"massinha"
	],
	opcoes: [
		{
			id: "exagero",
			rotulo: "Exagero",
			tipo: "escolha",
			valores: [
				{
					id: "medio",
					nome: "Médio"
				},
				{
					id: "leve",
					nome: "Leve"
				},
				{
					id: "muito",
					nome: "Muito"
				}
			],
			padrao: "medio",
			efeito: "imediato"
		},
		{
			id: "personagens",
			rotulo: "Personagens",
			tipo: "escolha",
			valores: [
				{
					id: "1",
					nome: "1"
				},
				{
					id: "2",
					nome: "2"
				},
				{
					id: "3-ou-mais",
					nome: "3 ou mais"
				}
			],
			padrao: "1",
			efeito: "imediato"
		},
		{
			id: "cenario",
			rotulo: "Cenário",
			tipo: "escolha",
			valores: [
				{
					id: "simples",
					nome: "Simples"
				},
				{
					id: "completo",
					nome: "Completo"
				},
				{
					id: "cor-unica",
					nome: "Cor única"
				}
			],
			padrao: "simples",
			efeito: "imediato"
		},
		{
			id: "expressoes",
			rotulo: "Expressões",
			tipo: "escolha",
			valores: [{
				id: "caricatas",
				nome: "Caricatas"
			}, {
				id: "discretas",
				nome: "Discretas"
			}],
			padrao: "caricatas",
			efeito: "imediato"
		},
		{
			id: "efeitos",
			rotulo: "Efeitos",
			tipo: "escolha",
			valores: [
				{
					id: "linhas-de-velocidade",
					nome: "Linhas de velocidade"
				},
				{
					id: "baloes",
					nome: "Balões"
				},
				{
					id: "estrelas",
					nome: "Estrelas"
				},
				{
					id: "onomatopeias",
					nome: "Onomatopeias"
				}
			],
			padrao: "linhas-de-velocidade",
			efeito: "imediato"
		}
	]
}, fv = {
	id: "retro-anos-30",
	nome: "Retrô anos 30",
	como: "Braços de borracha e corpo quicando no ritmo da música",
	bom: "Hamburguerias, cafés, barbearias",
	grupo: "Personagens",
	pronto: !1,
	desenhoPadrao: "cartoon-retro",
	desenhosRecomendados: [
		"cartoon-retro",
		"gravura-antiga",
		"traco-simples"
	],
	opcoes: [
		{
			id: "cor",
			rotulo: "Cor",
			tipo: "escolha",
			valores: [
				{
					id: "preto-e-branco",
					nome: "Preto e branco"
				},
				{
					id: "sepia",
					nome: "Sépia"
				},
				{
					id: "duas-cores",
					nome: "Duas cores"
				},
				{
					id: "colorido",
					nome: "Colorido"
				}
			],
			padrao: "preto-e-branco",
			efeito: "imediato"
		},
		{
			id: "pelicula",
			rotulo: "Película",
			tipo: "escolha",
			valores: [
				{
					id: "leve",
					nome: "Leve"
				},
				{
					id: "limpa",
					nome: "Limpa"
				},
				{
					id: "muito-gasta",
					nome: "Muito gasta"
				}
			],
			padrao: "leve",
			efeito: "imediato"
		},
		{
			id: "movimento",
			rotulo: "Movimento",
			tipo: "escolha",
			valores: [
				{
					id: "quicar",
					nome: "Quicar"
				},
				{
					id: "dancar",
					nome: "Dançar"
				},
				{
					id: "caminhar-no-ritmo",
					nome: "Caminhar no ritmo"
				}
			],
			padrao: "quicar",
			efeito: "imediato"
		},
		{
			id: "mistura",
			rotulo: "Mistura",
			tipo: "escolha",
			valores: [{
				id: "tudo-desenhado",
				nome: "Tudo desenhado"
			}, {
				id: "desenho-com-foto-real",
				nome: "Desenho com foto real"
			}],
			padrao: "tudo-desenhado",
			efeito: "novas-imagens"
		},
		{
			id: "cartelas-de-texto",
			rotulo: "Cartelas de texto",
			tipo: "escolha",
			valores: [{
				id: "com",
				nome: "Com"
			}, {
				id: "sem",
				nome: "Sem"
			}],
			padrao: "com",
			efeito: "imediato"
		}
	]
}, pv = {
	id: "explicativo-bonequinhos",
	nome: "Explicativo com bonequinhos",
	como: "Bonecos simples encenam o que o narrador explica",
	bom: "Ensinar, saúde, direitos, treinamento",
	grupo: "Explicar",
	pronto: !1,
	desenhoPadrao: "traco-simples",
	desenhosRecomendados: [
		"traco-simples",
		"cor-chapada",
		"massinha",
		"guache",
		"lapis-de-cor",
		"giz-de-cera"
	],
	opcoes: [
		{
			id: "boneco",
			rotulo: "Boneco",
			tipo: "escolha",
			valores: [
				{
					id: "palito",
					nome: "Palito"
				},
				{
					id: "cabeca-grande",
					nome: "Cabeça grande"
				},
				{
					id: "silhueta",
					nome: "Silhueta"
				},
				{
					id: "detalhado",
					nome: "Detalhado"
				}
			],
			padrao: "palito",
			efeito: "imediato"
		},
		{
			id: "cenario",
			rotulo: "Cenário",
			tipo: "escolha",
			valores: [
				{
					id: "simples",
					nome: "Simples"
				},
				{
					id: "branco",
					nome: "Branco"
				},
				{
					id: "completo",
					nome: "Completo"
				}
			],
			padrao: "simples",
			efeito: "imediato"
		},
		{
			id: "o-desenho-aparece",
			rotulo: "O desenho aparece",
			tipo: "escolha",
			valores: [
				{
					id: "sendo-tracado",
					nome: "Sendo traçado"
				},
				{
					id: "pronto",
					nome: "Pronto"
				},
				{
					id: "peca-por-peca",
					nome: "Peça por peça"
				}
			],
			padrao: "sendo-tracado",
			efeito: "imediato"
		},
		{
			id: "apoios",
			rotulo: "Apoios",
			tipo: "escolha",
			valores: [
				{
					id: "palavras-chave",
					nome: "Palavras-chave"
				},
				{
					id: "icones",
					nome: "Ícones"
				},
				{
					id: "setas",
					nome: "Setas"
				},
				{
					id: "numeros",
					nome: "Números"
				}
			],
			padrao: "palavras-chave",
			efeito: "imediato"
		},
		{
			id: "quem-fala",
			rotulo: "Quem fala",
			tipo: "escolha",
			valores: [{
				id: "so-narrador",
				nome: "Só narrador"
			}, {
				id: "narrador-e-personagens",
				nome: "Narrador e personagens"
			}],
			padrao: "so-narrador",
			efeito: "novo-roteiro"
		}
	]
}, mv = {
	id: "animacao-classica",
	nome: "Animação clássica de personagens",
	como: "Desenho animado com começo, meio e fim",
	bom: "Histórias, infantil, campanhas, séries",
	grupo: "Personagens",
	pronto: !1,
	desenhoPadrao: "cartoon",
	desenhosRecomendados: [
		"cartoon",
		"guache",
		"aquarela",
		"lapis-de-cor",
		"massinha",
		"anime",
		"infantil"
	],
	opcoes: [
		{
			id: "genero",
			rotulo: "Gênero",
			tipo: "escolha",
			valores: [
				{
					id: "aventura",
					nome: "Aventura"
				},
				{
					id: "comedia",
					nome: "Comédia"
				},
				{
					id: "romance",
					nome: "Romance"
				},
				{
					id: "fantasia",
					nome: "Fantasia"
				},
				{
					id: "dia-a-dia",
					nome: "Dia a dia"
				}
			],
			padrao: "aventura",
			efeito: "novo-roteiro"
		},
		{
			id: "personagens",
			rotulo: "Personagens",
			tipo: "escolha",
			valores: [
				{
					id: "2",
					nome: "2"
				},
				{
					id: "1",
					nome: "1"
				},
				{
					id: "3",
					nome: "3"
				},
				{
					id: "4-ou-mais",
					nome: "4 ou mais"
				}
			],
			padrao: "2",
			efeito: "novo-roteiro"
		},
		{
			id: "cenario",
			rotulo: "Cenário",
			tipo: "escolha",
			valores: [
				{
					id: "natureza",
					nome: "Natureza"
				},
				{
					id: "casa",
					nome: "Casa"
				},
				{
					id: "cidade",
					nome: "Cidade"
				},
				{
					id: "escola",
					nome: "Escola"
				},
				{
					id: "fantasia",
					nome: "Fantasia"
				},
				{
					id: "descrever",
					nome: "Descrever"
				}
			],
			padrao: "natureza",
			efeito: "novas-imagens"
		},
		{
			id: "planos",
			rotulo: "Planos",
			tipo: "escolha",
			valores: [
				{
					id: "variados",
					nome: "Variados"
				},
				{
					id: "abertos",
					nome: "Abertos"
				},
				{
					id: "proximos",
					nome: "Próximos"
				}
			],
			padrao: "variados",
			efeito: "imediato"
		},
		{
			id: "epoca",
			rotulo: "Época",
			tipo: "escolha",
			valores: [
				{
					id: "atual",
					nome: "Atual"
				},
				{
					id: "antiga",
					nome: "Antiga"
				},
				{
					id: "futurista",
					nome: "Futurista"
				}
			],
			padrao: "atual",
			efeito: "novas-imagens"
		}
	]
}, 
// src/estilos/desenhos.ts
W = (e, t, n, r, i) => ({
	id: e,
	nome: t,
	grupo: n,
	motor: !!i,
	tratamento: i ?? "original",
	pedido: r
}), G = "fotografia realista e colorida, luz natural lateral, textura nítida, objeto inteiro e isolado", hv = [
	W("foto-realista", "Realista colorida", "Foto", G),
	W("foto-cinematografica", "Cinematográfica", "Foto", "fotografia de cinema, contraluz quente, sombras azuladas, pouca profundidade de campo"),
	W("foto-pb-grao", "Preto e branco com grão", "Foto", G, "foto-grao"),
	W("duotone", "Duotone", "Foto", G, "duotone"),
	W("recorte-editorial", "Recorte editorial", "Impressão e recorte", "recorte de fotografia de revista em preto e branco, borda branca de tesoura, papel impresso"),
	W("halftone", "Halftone", "Impressão e recorte", G, "halftone"),
	W("colagem-recortada", "Colagem recortada", "Impressão e recorte", G, "recortada"),
	W("papel-camadas", "Papel em camadas", "Impressão e recorte", G, "papel-camadas"),
	W("risografia", "Risografia", "Impressão e recorte", G, "risografia"),
	W("gravura-antiga", "Gravura antiga", "Impressão e recorte", G, "gravura"),
	W("cartoon", "Cartoon", "Personagem e ilustração", "desenho cartoon, contorno preto grosso e uniforme, cores vivas, sombra simples"),
	W("cartoon-retro", "Cartoon retrô", "Personagem e ilustração", "desenho animado dos anos 30 em preto e branco, traço de nanquim, formas de borracha"),
	W("quadrinhos", "Quadrinhos", "Personagem e ilustração", "ilustração de quadrinhos, nanquim marcado, retícula de impressão, cores chapadas"),
	W("anime", "Anime", "Personagem e ilustração", "ilustração anime, linha fina e limpa, sombra em dois tons, luz clara"),
	W("infantil", "Infantil", "Personagem e ilustração", "ilustração de livro infantil, formas arredondadas, cores suaves, textura leve de tinta"),
	W("cor-chapada", "Cor chapada", "Personagem e ilustração", "ilustração vetorial em cores chapadas, sem contorno, formas geométricas simples"),
	W("traco-simples", "Traço simples", "Feito à mão", "desenho de linha preta única e fina sobre branco, um detalhe em cor"),
	W("rabisco", "Rabisco", "Feito à mão", G, "rabisco"),
	W("lapis-de-cor", "Lápis de cor", "Feito à mão", "desenho a lápis de cor, riscos visíveis na mesma direção, papel com textura"),
	W("giz-de-cera", "Giz de cera", "Feito à mão", "desenho a giz de cera, cobertura grossa e falhada, papel aparecendo"),
	W("carvao", "Carvão", "Feito à mão", "desenho a carvão, esfumado, contraste forte, papel cru"),
	W("guache", "Guache", "Pintura", "pintura a guache, pinceladas opacas e visíveis, bordas secas"),
	W("aquarela", "Aquarela", "Pintura", "pintura em aquarela, transparência, manchas de água, papel granulado"),
	W("tinta-oleo", "Tinta a óleo", "Pintura", "pintura a óleo, camada grossa de tinta, marcas de pincel, luz dramática"),
	W("massinha", "Massinha", "3D", "boneco de massinha de modelar, marcas de dedo, luz de estúdio suave"),
	W("3d-fofo", "3D fofo", "3D", "modelo 3D de formas arredondadas, material fosco macio, luz suave de estúdio"),
	W("feltro", "Feltro ou pelúcia", "3D", "objeto de feltro costurado, fibras visíveis, pontos de linha aparentes")
], gv = {
	id: "texto-formas",
	nome: "Texto e formas",
	grupo: "Sem imagem",
	motor: !0,
	tratamento: "original",
	pedido: ""
}, _v = {
	"foto-grao": "foto-pb-grao",
	original: "foto-realista"
}, ey = (e) => _v[e] ?? e, ty = (e) => {
	let t = ey(e);
	return t === gv.id ? gv : hv.find((e) => e.id === t) ?? hv[2];
}, ny = (e) => {
	let t = ty(e);
	return t.motor ? "foto-realista" : t.id;
}, ry = (e, t, n) => {
	let r = ty(t);
	return r.motor || r.id === e ? 0 : n;
}, K = (e, t, n, r = "novas-imagens") => {
	let i = n.split(", ").map((e) => ({
		id: e.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "").replace(/ /g, "-"),
		nome: e
	}));
	return {
		id: e,
		rotulo: t,
		tipo: "escolha",
		valores: i,
		padrao: i[0].id,
		efeito: r
	};
}, iy = {
	halftone: "Tamanho dos pontos",
	risografia: "Tamanho dos pontos",
	gravura: "Espessura das linhas",
	rabisco: "Espessura do traço",
	"papel-camadas": "Espessura do papel"
}, ay = {
	medio: 12,
	pequeno: 8,
	grande: 20
};
function oy(e) {
	let t = ty(e), n = [K("luz", "Luz", "Natural, Estúdio, Contraluz"), K("enquadramento", "Enquadramento", "Médio, Perto, Aberto")];
	return t.grupo === "Sem imagem" ? [] : t.motor || t.grupo === "Foto" ? [...iy[t.tratamento] ? [K("ponto", iy[t.tratamento], "Médio, Pequeno, Grande", "imediato")] : [], ...n] : {
		"Impressão e recorte": n,
		"Personagem e ilustração": [
			K("contorno", "Espessura do contorno", "Média, Fina, Grossa"),
			K("sombra", "Sombra", "Simples, Sem, Suave"),
			K("proporcao", "Proporção do corpo", "Natural, Cabeça grande, Alongada"),
			K("detalhe", "Nível de detalhe", "Médio, Baixo, Alto")
		],
		"Feito à mão": [
			K("traco", "Espessura do traço", "Média, Fina, Grossa"),
			K("firmeza", "Traço", "Solto, Firme"),
			K("preenchimento", "Preenchimento", "Parcial, Sem, Completo")
		],
		Pintura: [
			K("pincelada", "Pincelada", "Média, Fina, Larga"),
			K("tinta", "Quantidade de tinta", "Média, Aguada, Grossa"),
			K("suporte", "Suporte", "Papel, Tela")
		],
		"3D": [
			K("brilho", "Brilho", "Suave, Fosco, Forte"),
			K("proporcao", "Proporção", "Fofa, Natural"),
			K("luz", "Tipo de luz", "Estúdio, Janela, Fim de tarde")
		]
	}[t.grupo] ?? [];
}
var sy = (e, t = {}) => [ty(e).pedido, ...oy(e).filter((e) => e.efeito === "novas-imagens" && t[e.id] && t[e.id] !== e.padrao).map((e) => `${e.rotulo.toLowerCase()}: ${(e.valores.find((n) => n.id === t[e.id]) ?? e.valores[0]).nome.toLowerCase()}`)].filter(Boolean).join("; "), 
// src/estilos/index.ts
cy = [
	i0,
	d0,
	rv
], ly = [
	...cy,
	iv,
	av,
	ov,
	cv,
	sv,
	pv,
	dv,
	fv,
	mv,
	lv,
	uv
], uy = (e) => e === "colagem-papel" ? "colagem-grafica" : e, dy = (e) => cy.find((t) => t.id === uy(e)) ?? cy[0], fy = (e) => Object.fromEntries(dy(e).opcoes.map((e) => [e.id, e.padrao])), py = (e, t = {}) => Object.fromEntries(dy(e).opcoes.map((e) => [e.id, e.valores.some((n) => n.id === t[e.id]) ? t[e.id] : e.padrao])), 
// src/nucleo/catalogo.ts
my = {
	"big-shoulders+newsreader": {
		nome: "Big Shoulders + Newsreader",
		estilo: "poster-editorial",
		titulo: {
			familia: "Big Shoulders Display",
			peso: 900,
			altura: .86,
			caixaAlta: !0
		},
		texto: {
			familia: "Newsreader",
			peso: 500,
			italico: !0,
			altura: 1
		}
	},
	"league-gothic+literata": {
		nome: "League Gothic + Literata",
		estilo: "poster-editorial",
		titulo: {
			familia: "League Gothic",
			peso: 400,
			altura: .86,
			caixaAlta: !0
		},
		texto: {
			familia: "Literata",
			peso: 500,
			italico: !0,
			altura: 1
		}
	},
	"gloock+instrument-sans": {
		nome: "Gloock + Instrument Sans",
		estilo: "poster-editorial",
		titulo: {
			familia: "Gloock",
			peso: 400,
			altura: .98
		},
		texto: {
			familia: "Instrument Sans",
			peso: 500,
			altura: 1
		}
	},
	"young-serif+sometype-mono": {
		nome: "Young Serif + Sometype Mono",
		estilo: "colagem-grafica",
		titulo: {
			familia: "Young Serif",
			peso: 400,
			altura: 1
		},
		texto: {
			familia: "Sometype Mono",
			peso: 500,
			altura: 1
		}
	},
	"bagel-fat-one+familjen-grotesk": {
		nome: "Bagel Fat One + Familjen Grotesk",
		estilo: "colagem-grafica",
		titulo: {
			familia: "Bagel Fat One",
			peso: 400,
			altura: .96
		},
		texto: {
			familia: "Familjen Grotesk",
			peso: 600,
			altura: 1
		}
	},
	"anybody+rethink-sans": {
		nome: "Anybody + Rethink Sans",
		estilo: "tipografia-animada",
		titulo: {
			familia: "Anybody",
			peso: 900,
			altura: .84,
			caixaAlta: !0
		},
		texto: {
			familia: "Rethink Sans",
			peso: 600,
			altura: 1
		}
	},
	"bricolage-grotesque+dm-mono": {
		nome: "Bricolage Grotesque + DM Mono",
		estilo: "tipografia-animada",
		titulo: {
			familia: "Bricolage Grotesque",
			peso: 800,
			altura: .94
		},
		texto: {
			familia: "DM Mono",
			peso: 500,
			altura: 1
		}
	}
}, hy = [
	{
		id: "brasa",
		nome: "Brasa",
		papel: "#F2E6CF",
		tinta: "#17120E",
		destaque: "#E8481C"
	},
	{
		id: "cobalto",
		nome: "Cobalto",
		papel: "#EEF0F4",
		tinta: "#10131C",
		destaque: "#2456E6"
	},
	{
		id: "mata",
		nome: "Mata",
		papel: "#EFEBDD",
		tinta: "#12201A",
		destaque: "#1F8A54"
	},
	{
		id: "girassol",
		nome: "Girassol",
		papel: "#FFF7E0",
		tinta: "#1B1710",
		destaque: "#F2B705"
	},
	{
		id: "framboesa",
		nome: "Framboesa",
		papel: "#F7E9E6",
		tinta: "#200E18",
		destaque: "#D31C5B"
	},
	{
		id: "ameixa",
		nome: "Ameixa",
		papel: "#EFE9F5",
		tinta: "#1A1126",
		destaque: "#7A3FF2"
	}
], gy = (e) => {
	let t = parseInt(e.slice(1), 16);
	return [
		t >> 16,
		t >> 8 & 255,
		t & 255
	].map((e) => e / 255).map((e) => e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4);
}, _y = (e) => {
	let [t, n, r] = gy(e);
	return .2126 * t + .7152 * n + .0722 * r;
}, e2 = (e, t) => {
	let n = _y(e), r = _y(t);
	return (Math.max(n, r) + .05) / (Math.min(n, r) + .05);
}, 
// src/nucleo/tempo.ts
t2 = {
	linear: (e) => e,
	"cubic.out": (e) => 1 - (1 - e) ** 3,
	"expo.out": (e) => e >= 1 ? 1 : 1 - 2 ** (-10 * e),
	"back.out": (e) => 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2,
	elastica: (e) => e <= 0 ? 0 : e >= 1 ? 1 : 2 ** (-9 * e) * Math.sin((e * 8 - .75) * 2.0944) + 1
};
function n2(e) {
	if (e.curva !== "livre") return t2[e.curva];
	let [t, n, r, i] = e.bezier, a = (e, t, n) => 3 * e * n * (1 - n) ** 2 + 3 * t * n * n * (1 - n) + n ** 3;
	return (e) => {
		if (e <= 0) return 0;
		if (e >= 1) return 1;
		let o = 0, s = 1;
		for (let n = 0; n < 22; n++) {
			let n = (o + s) / 2;
			a(t, r, n) < e ? o = n : s = n;
		}
		return a(n, i, (o + s) / 2);
	};
}
function r2(e) {
	let t = 0;
	return {
		itens: e.cenas.map((e, n) => {
			let r = t;
			return t += e.duracao, {
				cena: e,
				i: n,
				inicio: r,
				fim: t
			};
		}),
		total: t,
		quadros: Math.round(t * e.formato.fps)
	};
}
var i2 = (e) => e.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[^a-z0-9]/g, ""), a2 = (e) => e.trim() ? e.trim().split(/\s+/) : [];
function o2(e, t, n, r, i) {
	if (!e.voz?.palavras.length || !t.length) return null;
	let a = e.voz.palavras.map((e) => i2(e.texto)), o = [], s = 0;
	n = [...n];
	for (let n of t.map(i2)) {
		let t = n ? a.indexOf(n, s) : -1;
		t < 0 ? o.push(null) : (o.push(e.voz.inicio + e.voz.palavras[t].de - .05), s = t + 1);
	}
	if (o.filter((e) => e !== null).length < Math.ceil(t.length / 2)) return null;
	for (let a = 0; a < t.length; a++) {
		let t = o[a];
		if (t === null) {
			let e = a ? n[a - 1] : r - i, s = o.slice(a).find((e) => e !== null);
			t = s == null ? e + i : Math.min(e + i, s);
		}
		n[a] = Math.min(Math.max(t, r, a ? n[a - 1] : 0), Math.max(r, e.duracao - .5));
	}
	return n;
}
function s2(e, t, n, r) {
	let i, a = a2(t);
	if (!a.length && e.voz?.palavras.length) i = e.voz.palavras.flatMap((t) => a2(t.texto).map((n, r) => ({
		texto: n,
		t: e.voz.inicio + t.de + r * .05
	})));
	else {
		let t = a.length ? a : a2(e.fala), o = t.reduce((e, t) => e + t.length + 1, 0), s = Math.max(.3, (e.voz ? e.voz.inicio + e.voz.duracao : r - .3) - n), c = 0, l = t.map((e) => {
			let t = n + c / o * s;
			return c += e.length + 1, t;
		}), u = o2(e, t, l, n, .15) ?? l;
		i = t.map((e, t) => ({
			texto: e,
			t: u[t]
		}));
	}
	let o = [], s = [], c = () => {
		s.length && o.push({
			palavras: s,
			de: s[0].t,
			ate: r
		}), s = [];
	};
	for (let e of i) (s.length >= 4 || s.reduce((e, t) => e + t.texto.length + 1, e.texto.length) > 22) && c(), s.push(e), /[.!?;:]$/.test(e.texto) && c();
	return c(), o.forEach((e, t) => {
		o[t + 1] && (e.ate = o[t + 1].de);
	}), o;
}
function c2(e, t) {
	let n = e.itens.filter((e) => e.inicio === null).indexOf(t), r = t.inicio ?? (e.transicao.tipo === "corte" ? .04 : e.transicao.duracao * .45) + Math.max(0, n) * .12, i = Math.max(r, t.fim ?? e.duracao), a = t.atraso / 1e3, o = t.modo === "letra" || t.modo === "gigante" ? a * .32 : 0, s = t.tipo === "texto" ? a2(t.texto) : [], c = r, l = s.map((e) => {
		let n = c;
		return t.modo !== "bloco" && (c += o ? Math.max(a, e.length * o) : a), n;
	});
	return t.inicio === null && t.modo !== "bloco" && (l = o2(e, s, l, r, a) ?? l), {
		t0: r,
		fim: i,
		palavras: s,
		t: l,
		passoLetra: o,
		grupos: t.tipo === "texto" && t.modo === "legenda" ? s2(e, t.texto, r, i) : []
	};
}
function l2(e) {
	let t = e.movimento.velocidade, n = e.movimento.atraso / 1e3, r = e.transicao.tipo === "corte", i = e.partes, a = e.texto.modo, o = .5 / t, s = a === "legenda" ? [] : a2(e.texto.linha), c = a === "legenda" ? [] : a2(e.texto.destaque), l = r ? .04 : e.transicao.duracao * .45, u = i.texto.inicio ?? l, d = a === "letra" || a === "maquina", f = s.join(" ").length + c.join(" ").length, p = a === "palavra" || a === "bloco" ? 0 : a === "maquina" ? Math.min(Math.max(.02, n * .55), e.duracao * .55 / Math.max(1, f)) : a === "letra" ? Math.min(n * .42, e.duracao * .5 / Math.max(1, f)) : n * .32, m = u, h = s.map((e, t) => {
		if (!d) return u + t * n;
		let r = m;
		return m += (e.length + 1) * p, r;
	});
	d || (m = u + s.length * n + (s.length ? .06 : 0));
	for (let e of c) h.push(m), m += d ? (e.length + 1) * p : Math.max(n, e.length * p);
	h = a === "bloco" ? h.map(() => u) : o2(e, [...s, ...c], h, u, n) ?? h;
	let ee = h.slice(0, s.length), te = h.slice(s.length), ne = (t) => i[t].fim ?? e.duracao;
	return {
		entrada: o,
		tForma: i.forma.inicio ?? (r ? -.16 : l * .4),
		tImagem: i.imagem.inicio ?? (r ? -.1 : l * .6 + .02),
		tEtiqueta: i.etiqueta.inicio ?? (r ? -.16 : l * .4),
		palavras: s,
		destaques: c,
		tPalavras: ee,
		tDestaques: te,
		passoLetra: p,
		fim: {
			forma: ne("forma"),
			imagem: ne("imagem"),
			texto: ne("texto"),
			etiqueta: ne("etiqueta")
		},
		grupos: a === "legenda" ? s2(e, "", u, ne("texto")) : []
	};
}
function u2(e) {
	let t = [];
	for (let { cena: n, i: r, inicio: i } of r2(e).itens) {
		for (let e of n.sons) e.t < n.duracao && t.push({
			t: i + e.t,
			tipo: e.tipo,
			forca: e.volume,
			dur: .5
		});
		for (let e of n.itens) {
			if (e.oculto || e.som === "nenhum") continue;
			let r = c2(n, e), a = e.som === "auto" ? !n.sonsAuto || e.tipo === "forma" || r.grupos.length ? null : e.tipo === "imagem" ? "impacto" : "toque" : e.som;
			a && r.t0 < n.duracao && t.push({
				t: i + r.t0 + (a === "impacto" ? .1 : 0),
				tipo: a,
				forca: e.som === "auto" ? .55 : .9,
				dur: .5
			});
		}
		if (n.efeito === "sino" && t.push({
			t: i + (l2(n).tDestaques[0] ?? .2),
			tipo: "sino",
			forca: 1
		}), !n.sonsAuto) continue;
		let e = l2(n);
		n.transicao.tipo === "corte" || n.transicao.tipo === "piscada" || r === 0 ? t.push({
			t: i,
			tipo: "corte",
			forca: .8
		}) : t.push({
			t: i,
			tipo: "vento",
			forca: .8,
			dur: n.transicao.duracao
		}), n.imagem && !n.partes.imagem.oculto && t.push({
			t: i + Math.max(0, e.tImagem + .1 / n.movimento.velocidade),
			tipo: "impacto",
			forca: .55 + .25 * n.movimento.intensidade
		}), !n.partes.texto.oculto && n.texto.modo === "bloco" ? t.push({
			t: i + (e.tDestaques[0] ?? e.tPalavras[0] ?? 0),
			tipo: "toque",
			forca: 1
		}) : n.partes.texto.oculto || (e.tPalavras.forEach((e) => t.push({
			t: i + e,
			tipo: "toque",
			forca: .4
		})), e.tDestaques.forEach((e, n) => t.push({
			t: i + e,
			tipo: "toque",
			forca: n ? .6 : 1
		})));
	}
	return t.sort((e, t) => e.t - t.t);
}
// src/nucleo/vestir.ts
var d2 = (e, t) => {
	let n = parseInt(e.slice(1), 16), [r, i, a] = [
		n >> 16,
		n >> 8 & 255,
		n & 255
	].map((e) => e / 255), o = Math.max(r, i, a), s = Math.min(r, i, a), c = o - s, l = (o + s) / 2, u = c ? (o === r ? ((i - a) / c + 6) % 6 : o === i ? (a - r) / c + 2 : (r - i) / c + 4) * 60 : 20;
	u = (u + t) % 360;
	let d = Math.max(.62, c ? c / (1 - Math.abs(2 * l - 1)) : 0), f = Math.min(.66, Math.max(.5, l)), p = d * Math.min(f, 1 - f), m = (e) => {
		let t = (e + u / 30) % 12;
		return Math.round(255 * (f - p * Math.max(-1, Math.min(t - 3, 9 - t, 1)))).toString(16).padStart(2, "0");
	};
	return `#${m(0)}${m(8)}${m(4)}`;
};
function f2(e, t) {
	let n = e.cenas[t], r = [...new Set(e.cenas.slice(t).concat(e.cenas.slice(0, t)).flatMap((e) => e.imagem ? [e.imagem.arquivo] : []))];
	return {
		r: e,
		c: n,
		i: t,
		primeira: t === 0,
		ultima: t === e.cenas.length - 1 && t > 0,
		opcoes: e.estilo.opcoes,
		desenho: e.estilo.desenho,
		letras: n.texto.destaque.length,
		imagens: r,
		sorte: (n) => function(e) {
			let t = e >>> 0;
			return () => {
				t = t + 0x6d2b79f5 | 0;
				let e = Math.imul(t ^ t >>> 15, 1 | t);
				return (((e = e + Math.imul(e ^ e >>> 7, 61 | e) ^ e) ^ e >>> 14) >>> 0) / 4294967296;
			};
		}(e.semente * 17 + t * 389 + n * 53)(),
		cor: (t) => c3(e.paleta, t),
		contraste: e2,
		item: (e, t) => {
			let r = 1;
			for (; n.itens.some((t) => t.id === `e-${e}-${r}`);) r++;
			let i = m4.safeParse({
				...t,
				id: `e-${e}-${r}`
			});
			if (!i.success) throw Error(`Item do estilo inválido: ${i.error.message}`);
			n.itens.length < q.itens && n.itens.push(i.data);
		},
		limpar: (e) => {
			n.itens = n.itens.filter((t) => !t.id.startsWith(`e-${e}-`));
		}
	};
}
function p2(e) {
	let t = ty(e.estilo.desenho), n = ay[e.estilo.ponto] ?? 12;
	for (let r of e.cenas) {
		r.imagem && Object.assign(r.imagem, {
			tratamento: t.tratamento,
			ponto: n
		});
		for (let e of r.itens) e.tipo === "imagem" && e.id.startsWith("e-") && Object.assign(e, {
			tratamento: t.tratamento,
			ponto: n
		});
	}
}
var m2 = (e) => {
	for (; e.paleta.extras.length < 2;) e.paleta.extras.push(d2(e.paleta.destaque, e.paleta.extras.length ? 48 : 165));
};
function h2(e, t, n, r) {
	let i = dy(t);
	return e.estilo.animacao = i.id, e.estilo.desenho = ey(n ?? i.desenhoPadrao), e.estilo.opcoes = py(i.id, r), e.estilo.bordas = "rasgado", e.estilo.sombra = 1, e.audio.musica = i.trilha, m2(e), e.estilo.desenho === "texto-formas" && !i.desenhosRecomendados.includes("texto-formas") && (e.estilo.desenho = i.desenhoPadrao), e.cenas.forEach((t, n) => {
		t.itens = t.itens.filter((e) => !e.id.startsWith("e-")), Object.assign(t.texto, {
			modo: "padrao",
			realce: "nenhum",
			pulso: 1,
			balanco: 1,
			cor: "auto",
			corDestaque: "auto"
		}), t.partes.imagem.oculto = !1, t.imagem && Object.assign(t.imagem, {
			cobrir: !1,
			veu: 0,
			contorno: 0
		});
		let r = f2(e, n);
		i.base(r);
		for (let t of i.opcoes) i.regras[t.id](r, e.estilo.opcoes[t.id]);
	}), p2(e), e;
}
function g2(e, t) {
	if (t.ponto && (e.estilo.ponto = t.ponto), t.animacao && dy(t.animacao).id !== e.estilo.animacao) return h2(e, t.animacao, t.desenho, {
		...fy(t.animacao),
		...t.opcoes
	});
	let n = dy(e.estilo.animacao), r = py(n.id, e.estilo.opcoes), i = py(n.id, {
		...r,
		...t.opcoes
	}), a = n.opcoes.filter((e) => r[e.id] !== i[e.id]);
	if (t.desenho) {
		let r = ey(t.desenho);
		(r !== "texto-formas" || n.desenhosRecomendados.includes(r)) && (e.estilo.desenho = r);
	}
	return a.length && m2(e), e.estilo.opcoes = i, e.cenas.forEach((r, o) => {
		let s = f2(e, o);
		t.desenho && (n.aoDesenhar?.(s), n.id === "tipografia-animada" && n.regras.fundo(s, i.fundo));
		for (let e of a) n.regras[e.id](s, i[e.id]);
		a.some((e) => ["visual", "composicao"].includes(e.id)) && n.regras.bordas?.(s, i.bordas);
	}), (t.desenho || t.ponto || a.length) && p2(e), e;
}
// src/nucleo/receita.ts
var _2 = {
	fundo: [
		"papel",
		"tinta",
		"destaque"
	],
	entrada: [
		"subir-desfoque",
		"impacto",
		"girar-queda",
		"deslizar",
		"crescer",
		"surgir",
		"tracar",
		"nenhuma"
	],
	saida: [
		"nenhuma",
		"sumir",
		"encolher",
		"crescer",
		"deslizar",
		"cair"
	],
	enfase: [
		"nenhuma",
		"pulsar",
		"balancar",
		"flutuar",
		"tremer",
		"girar",
		"respirar",
		"piscar",
		"orbitar"
	],
	direcao: [
		"auto",
		"cima",
		"baixo",
		"esquerda",
		"direita"
	],
	curva: [
		"expo.out",
		"cubic.out",
		"back.out",
		"elastica",
		"linear",
		"livre"
	],
	modoTexto: [
		"padrao",
		"palavra",
		"letra",
		"maquina",
		"bloco",
		"gigante",
		"legenda"
	],
	modoItem: [
		"letra",
		"palavra",
		"bloco",
		"gigante",
		"legenda"
	],
	alinhar: [
		"esquerda",
		"centro",
		"direita"
	],
	papelFonte: ["titulo", "texto"],
	tipoItem: [
		"texto",
		"imagem",
		"forma"
	],
	som: [
		"toque",
		"impacto",
		"corte",
		"vento",
		"sino",
		"estalo",
		"papel",
		"subida",
		"digital",
		"gota"
	],
	camera: [
		"nenhuma",
		"aproximar",
		"afastar",
		"deslocar",
		"tremor"
	],
	transicao: [
		"corte",
		"varrer-cima",
		"circulo",
		"chicote",
		"zoom-desfoque",
		"rasgo",
		"piscada",
		"deslizar"
	],
	forma: [
		"nenhuma",
		"circulo",
		"quadrado",
		"arco",
		"raios"
	],
	formaItem: [
		"circulo",
		"quadrado",
		"arco",
		"raios",
		"linha",
		"seta",
		"estrela",
		"triangulo",
		"anel",
		"balao",
		"circulo-mao",
		"seta-mao",
		"estrela-mao",
		"raios-mao",
		"xis-mao",
		"coracao-mao",
		"espiral",
		"ziguezague",
		"rabisco"
	],
	tratamento: [
		"foto-grao",
		"halftone",
		"cor-chapada",
		"original",
		"duotone",
		"risografia",
		"gravura",
		"papel-camadas",
		"recortada",
		"rabisco"
	],
	realce: [
		"nenhum",
		"cor",
		"tamanho",
		"caixa",
		"sublinhado"
	],
	textura: [
		"nenhuma",
		"papel",
		"pontos",
		"linhas",
		"quadriculado",
		"raios"
	],
	bordas: [
		"rasgado",
		"tesoura",
		"limpo"
	],
	tamanhoPonto: [
		"medio",
		"pequeno",
		"grande"
	],
	particulas: [
		"nenhuma",
		"vapor",
		"brasas",
		"farinha",
		"brilhos"
	],
	efeito: ["nenhum", "sino"],
	estilo: cy.map((e) => e.id),
	trilha: [
		"suingue",
		"pulso",
		"calma"
	],
	fontes: [
		"big-shoulders+newsreader",
		"league-gothic+literata",
		"gloock+instrument-sans",
		"young-serif+sometype-mono",
		"bagel-fat-one+familjen-grotesk",
		"anybody+rethink-sans",
		"bricolage-grotesque+dm-mono"
	]
}, e4 = {
	duracao: [1, 20],
	intensidade: [0, 2],
	velocidade: [.5, 2],
	atraso: [0, 160],
	cameraIntensidade: [0, 2],
	transicaoDuracao: [.15, .8],
	imagemX: [-100, 1180],
	imagemY: [200, 1900],
	imagemEscala: [.25, 2],
	rotacao: [-180, 180],
	ponto: [6, 26],
	contorno: [0, 24],
	fundoVerde: [.2, 1],
	textoTamanho: [.5, 1.5],
	textoX: [40, 700],
	textoY: [300, 1600],
	textoLargura: [300, 1e3],
	formaTamanho: [200, 1500],
	formaD: [-600, 600],
	opacidade: [0, 1],
	tempo: [0, 20],
	movDuracao: [.1, 3],
	itemX: [-400, 1480],
	itemY: [-400, 2320],
	itemEscala: [.1, 5],
	itemTamanho: [20, 600],
	itemLargura: [20, 1600],
	recorte: [0, .45],
	profundidade: [0, 1.5],
	vozInicio: [0, 5],
	musicaInicio: [0, 600],
	pulso: [0, 3],
	balanco: [0, 2],
	veu: [0, 1],
	luz: [0, 2],
	sombra: [0, 2],
	volume: [0, 1.2],
	bpm: [90, 150],
	grao: [0, 1]
}, q = {
	linha: 48,
	destaque: 36,
	etiqueta: 34,
	fantasma: 14,
	item: 240,
	itens: 40,
	extras: 3
}, t4 = [{
	id: "9:16",
	nome: "Vertical 9:16",
	largura: 1080,
	altura: 1920
}], n4 = {
	topo: 297,
	base: 422,
	lados: 49
}, J = (e) => V(_2[e]), Y = (e) => L().min(e4[e][0]).max(e4[e][1]), r4 = F().regex(/^#[0-9a-fA-F]{6}$/), i4 = [
	"papel",
	"tinta",
	"destaque",
	"extra1",
	"extra2",
	"extra3"
], a4 = f_([V(i4), r4]), o4 = f_([H("auto"), a4]), s4 = F().min(1).refine((e) => !/^([/\\]|[a-z]+:)/i.test(e) && !e.split(/[/\\]/).includes(".."), "O caminho precisa ficar dentro da pasta do vídeo"), c4 = function(e, t, n) {
	let r = t instanceof D;
	return new m_({
		type: "tuple",
		items: e,
		rest: r ? t : null,
		..._(r ? n : t)
	});
}([
	L().min(0).max(1),
	L().min(-2).max(3),
	L().min(0).max(1),
	L().min(-2).max(3)
]), l4 = (e, t) => B({
	tipo: J(e).default(t),
	direcao: J("direcao").default("auto"),
	duracao: Y("movDuracao").default(e === "saida" ? .35 : .5),
	intensidade: Y("intensidade").default(1),
	curva: J("curva").default("expo.out"),
	bezier: c4.default([
		.2,
		.8,
		.2,
		1
	])
}), u4 = B({
	tipo: J("enfase").default("nenhuma"),
	intensidade: Y("intensidade").default(1),
	velocidade: Y("velocidade").default(1)
}), d4 = B({
	topo: Y("recorte").default(0),
	base: Y("recorte").default(0),
	esq: Y("recorte").default(0),
	dir: Y("recorte").default(0)
}), f4 = f_([J("fontes"), s4]).nullable().default(null), p4 = {
	inicio: Y("tempo").nullable().default(null),
	fim: Y("tempo").nullable().default(null)
}, m4 = B({
	id: F().regex(/^[a-z0-9-]{1,24}$/).refine((e) => ![
		"texto",
		"imagem",
		"forma",
		"etiqueta",
		"linha",
		"destaque"
	].includes(e), "Nome reservado"),
	tipo: J("tipoItem"),
	nome: F().max(40).default(""),
	x: Y("itemX").default(540),
	y: Y("itemY").default(960),
	escala: Y("itemEscala").default(1),
	rotacao: Y("rotacao").default(0),
	opacidade: Y("opacidade").default(1),
	profundidade: Y("profundidade").default(.12),
	oculto: R().default(!1),
	travado: R().default(!1),
	cor: o4.default("auto"),
	largura: Y("itemLargura").default(800),
	altura: Y("itemLargura").default(400),
	texto: F().max(q.item).default(""),
	modo: J("modoItem").default("palavra"),
	papel: J("papelFonte").default("titulo"),
	fonte: f4,
	tamanho: Y("itemTamanho").default(110),
	alinhar: J("alinhar").default("centro"),
	fundo: f_([V(["auto", "nenhum"]), a4]).default("auto"),
	atraso: Y("atraso").default(80),
	arquivo: s4.nullable().default(null),
	tratamento: J("tratamento").default("foto-grao"),
	ponto: Y("ponto").default(12),
	contorno: Y("contorno").default(0),
	fundoVerde: Y("fundoVerde").default(.6),
	recorte: d4.prefault({}),
	forma: J("formaItem").default("circulo"),
	...p4,
	entrada: l4("entrada", "subir-desfoque").prefault({}),
	enfase: u4.prefault({}),
	saida: l4("saida", "nenhuma").prefault({}),
	som: f_([V(["auto", "nenhum"]), J("som")]).default("auto")
}).refine((e) => e.tipo !== "imagem" || !!e.arquivo, {
	message: "Item de imagem sem arquivo",
	path: ["arquivo"]
}), h4 = B({
	opacidade: Y("opacidade").default(1),
	rotacao: Y("rotacao").default(0),
	...p4,
	oculto: R().default(!1),
	travado: R().default(!1),
	enfase: u4.prefault({}),
	saida: l4("saida", "nenhuma").prefault({})
}), g4 = [
	"forma",
	"imagem",
	"texto",
	"etiqueta"
], _4 = B({
	id: F().regex(/^[a-z0-9-]{1,24}$/),
	tipo: J("som"),
	t: Y("tempo"),
	volume: Y("volume").default(1)
}), e3 = B({
	texto: F(),
	de: L().min(0),
	ate: L().min(0)
}), t3 = B({
	id: F().regex(/^[a-z0-9-]{1,24}$/),
	duracao: Y("duracao"),
	fundo: a4,
	etiqueta: F().max(q.etiqueta),
	fantasma: F().max(q.fantasma),
	texto: B({
		linha: F().max(q.linha),
		destaque: F().max(q.destaque),
		x: Y("textoX"),
		y: Y("textoY"),
		tamanho: Y("textoTamanho"),
		alturaMax: L().min(200).max(1300),
		largura: Y("textoLargura").default(960),
		modo: J("modoTexto").default("padrao"),
		fonte: f4,
		cor: o4.default("auto"),
		corDestaque: o4.default("auto"),
		realce: J("realce").default("nenhum"),
		pulso: Y("pulso").default(1),
		balanco: Y("balanco").default(1)
	}),
	imagem: B({
		arquivo: s4,
		x: Y("imagemX"),
		y: Y("imagemY"),
		escala: Y("imagemEscala"),
		rotacao: Y("rotacao"),
		tratamento: J("tratamento"),
		ponto: Y("ponto"),
		contorno: Y("contorno"),
		fundoVerde: Y("fundoVerde"),
		recorte: d4.prefault({}),
		cobrir: R().default(!1),
		veu: Y("veu").default(0)
	}).nullable(),
	forma: B({
		tipo: J("forma"),
		cor: a4,
		tamanho: Y("formaTamanho"),
		dx: Y("formaD"),
		dy: Y("formaD")
	}),
	particulas: J("particulas"),
	textura: J("textura").default("nenhuma"),
	luz: Y("luz").default(0),
	movimento: B({
		entrada: J("entrada"),
		intensidade: Y("intensidade"),
		velocidade: Y("velocidade"),
		atraso: Y("atraso"),
		curva: J("curva"),
		direcao: J("direcao").default("auto"),
		bezier: c4.default([
			.2,
			.8,
			.2,
			1
		])
	}),
	camera: B({
		tipo: J("camera"),
		intensidade: Y("cameraIntensidade")
	}),
	transicao: B({
		tipo: J("transicao"),
		duracao: Y("transicaoDuracao")
	}),
	efeito: J("efeito"),
	itens: z(m4).max(q.itens).default([]).refine((e) => new Set(e.map((e) => e.id)).size === e.length, "Há itens com o mesmo id"),
	partes: B({
		texto: h4.prefault({}),
		imagem: h4.prefault({}),
		forma: h4.prefault({}),
		etiqueta: h4.prefault({})
	}).prefault({}),
	ordem: z(F()).default([]),
	sons: z(_4).max(60).default([]),
	sonsAuto: R().default(!0),
	fala: F().default(""),
	quem: F().default("narrador"),
	voz: B({
		arquivo: s4,
		duracao: L().positive(),
		inicio: L().min(0).max(5),
		palavras: z(e3)
	}).nullable().default(null)
}), n3 = B({
	versao: H(2),
	titulo: F(),
	semente: L().int(),
	formato: B({
		tipo: H("9:16"),
		largura: H(1080),
		altura: H(1920),
		fps: L().int().min(24).max(60)
	}),
	estilo: B({
		animacao: e0((e) => typeof e == "string" ? uy(e) : e, J("estilo")),
		grao: Y("grao"),
		desenho: F().transform(ey).default("foto-pb-grao"),
		base: F().default("foto-realista"),
		ponto: J("tamanhoPonto").default("medio"),
		opcoes: g_(F(), F()).default({}),
		bordas: J("bordas").default("rasgado"),
		sombra: Y("sombra").default(1)
	}),
	paleta: B({
		papel: r4,
		tinta: r4,
		destaque: r4,
		extras: z(r4).max(q.extras).default([])
	}),
	fontes: J("fontes"),
	fontesProprias: B({
		titulo: s4.nullable().default(null),
		texto: s4.nullable().default(null)
	}).prefault({}),
	audio: B({
		musica: J("trilha"),
		arquivo: s4.nullable().default(null),
		arquivoInicio: Y("musicaInicio").default(0),
		bpm: Y("bpm"),
		trilha: Y("volume"),
		efeitos: Y("volume"),
		voz: Y("volume")
	}),
	cenas: z(t3).min(1).max(120).refine((e) => new Set(e.map((e) => e.id)).size === e.length, "Há cenas com o mesmo id")
}), r3 = B({
	versao: H(1).default(1),
	valores: g_(F(), s_()).default({}),
	cenas: z(B({
		id: F(),
		copiaDe: F().optional(),
		nova: R().optional()
	})).optional(),
	conhecidas: z(F()).optional(),
	itens: g_(F(), B({
		novos: z(s_()).default([]),
		removidos: z(F()).default([])
	})).optional()
}), i3 = () => ({
	versao: 1,
	valores: {}
}), a3 = (e, t = {}) => t3.parse({
	id: e,
	duracao: 3,
	fundo: "papel",
	etiqueta: "",
	fantasma: "",
	texto: {
		linha: "",
		destaque: "",
		x: 60,
		y: 374,
		tamanho: 1,
		alturaMax: 480
	},
	imagem: null,
	forma: {
		tipo: "nenhuma",
		cor: "destaque",
		tamanho: 800,
		dx: 0,
		dy: 0
	},
	particulas: "nenhuma",
	movimento: {
		entrada: "subir-desfoque",
		intensidade: 1,
		velocidade: 1,
		atraso: 80,
		curva: "expo.out"
	},
	camera: {
		tipo: "nenhuma",
		intensidade: 1
	},
	transicao: {
		tipo: "corte",
		duracao: .4
	},
	efeito: "nenhum",
	...t
}), o3 = (e) => m4.parse({
	profundidade: e.tipo === "imagem" ? 1 : e.tipo === "forma" ? .65 : .12,
	...e.tipo === "forma" ? {
		largura: 400,
		altura: 400,
		entrada: { tipo: "crescer" }
	} : {},
	...e
});
function s3(e) {
	let t = [
		...g4.slice(0, 2),
		"texto",
		...e.itens.map((e) => e.id),
		"etiqueta"
	], n = [...e.ordem.filter((n, r) => t.includes(n) && e.ordem.indexOf(n) === r)];
	return t.forEach((e, r) => {
		if (n.includes(e)) return;
		let i = t.slice(0, r).reverse().find((e) => n.includes(e));
		n.splice(i ? n.indexOf(i) + 1 : 0, 0, e);
	}), n;
}
var c3 = (e, t) => t.startsWith("#") ? t : t.startsWith("extra") ? e.extras[t.slice(5) - 1] ?? e.destaque : e[t] ?? e.destaque, l3 = (e, t) => Array.isArray(e) ? e.find((e) => e.id === t) : e?.[t];
function u3(e, t) {
	return t.split(".").reduce(l3, e);
}
function d3(e, t) {
	let n = n3.safeParse(e), r = structuredClone(n.success ? n.data : e);
	if (!t) return r;
	if (t.cenas?.length) {
		let e = new Map(r.cenas.map((e) => [e.id, e])), n = [], i = /* @__PURE__ */ new Set();
		for (let { id: r, copiaDe: a, nova: o } of t.cenas) {
			if (o && !e.has(r) && !i.has(r) && /^[a-z0-9-]{1,24}$/.test(r)) {
				n.push(a3(r)), i.add(r);
				continue;
			}
			let t = e.get(a ?? r);
			t && !i.has(r) && (n.push({
				...structuredClone(t),
				id: r
			}), i.add(r));
		}
		let a = new Set(t.conhecidas ?? r.cenas.map((e) => e.id));
		r.cenas.forEach((e, t) => {
			if (i.has(e.id) || a.has(e.id)) return;
			let o = r.cenas.slice(0, t).reverse().find((e) => i.has(e.id));
			n.splice(o ? n.findIndex((e) => e.id === o.id) + 1 : 0, 0, e), i.add(e.id);
		}), n.length && (r.cenas = n);
	}
	let i = t.valores ?? {}, a = (e) => typeof i[e] == "string" ? i[e] : void 0, o = Object.fromEntries(Object.entries(i).flatMap(([e, t]) => e.startsWith("estilo.opcoes.") && typeof t == "string" ? [[e.slice(14), t]] : [])), s = a("estilo.animacao"), c = a("estilo.desenho"), l = a("estilo.ponto");
	(s || c || l || Object.keys(o).length) && g2(r, {
		animacao: s,
		desenho: c,
		ponto: l,
		opcoes: o
	});
	for (let [e, n] of Object.entries(t.itens ?? {})) {
		let t = r.cenas.find((t) => t.id === e);
		if (!t) continue;
		let i = new Set(n.removidos ?? []);
		t.itens = t.itens.filter((e) => !i.has(e.id));
		for (let e of n.novos ?? []) {
			let n = m4.safeParse(e);
			n.success && t.itens.length < q.itens && !t.itens.some((e) => e.id === n.data.id) && t.itens.push(n.data);
		}
	}
	let u = /* @__PURE__ */ new Map();
	for (let [e, t] of Object.entries(i)) {
		if (/^estilo\.(animacao|desenho|ponto|opcoes)/.test(e)) continue;
		let n = e.split("."), i = n.pop(), a = n.reduce(l3, r);
		a && !Array.isArray(a) && i !== "id" && Object.hasOwn(a, i) && (u.set(e, {
			alvo: a,
			fim: i,
			valor: a[i]
		}), a[i] = t);
	}
	let d = n3.safeParse(r);
	if (d.success) return d.data;
	for (let e of d.error.issues) {
		let t = e.path.map((t, n) => e.path[n - 1] === "cenas" && typeof t == "number" ? r.cenas[t].id : e.path[n - 1] === "itens" && typeof t == "number" ? r.cenas[e.path[1]].itens[t].id : String(t)).join(".");
		for (let [e, n] of u) (t === e || t.startsWith(e + ".") || e.startsWith(t + ".")) && (n.alvo[n.fim] = n.valor);
	}
	return n3.parse(r);
}
// src/nucleo/controles.ts
var f3 = {
	papel: "Papel",
	tinta: "Tinta",
	destaque: "Destaque",
	"subir-desfoque": "Subir com desfoque",
	impacto: "Impacto",
	"girar-queda": "Cair girando",
	deslizar: "Deslizar",
	"expo.out": "Rápida e suave",
	"cubic.out": "Suave",
	"back.out": "Passa e volta",
	elastica: "Elástica",
	linear: "Constante",
	nenhuma: "Nenhuma",
	aproximar: "Aproximar",
	afastar: "Afastar",
	deslocar: "Deslocar",
	tremor: "Tremor",
	corte: "Corte seco",
	"varrer-cima": "Varrer para cima",
	circulo: "Círculo",
	chicote: "Chicote",
	"zoom-desfoque": "Zoom com desfoque",
	rasgo: "Rasgo de papel",
	quadrado: "Quadrado",
	arco: "Arco",
	raios: "Raios",
	"foto-grao": "Foto com grão",
	halftone: "Halftone",
	"cor-chapada": "Cor chapada",
	vapor: "Vapor",
	brasas: "Brasas",
	farinha: "Farinha",
	nenhum: "Nenhum",
	sino: "Sino",
	original: "Cores originais",
	suingue: "Suingue",
	surgir: "Surgir",
	crescer: "Crescer",
	sumir: "Sumir",
	encolher: "Encolher",
	cair: "Cair",
	pulsar: "Pulsar",
	balancar: "Balançar",
	flutuar: "Flutuar",
	tremer: "Tremer",
	girar: "Girar",
	respirar: "Respirar",
	piscar: "Piscar",
	auto: "Automático",
	cima: "De cima",
	baixo: "De baixo",
	esquerda: "Da esquerda",
	direita: "Da direita",
	livre: "Curva livre",
	padrao: "Padrão do estilo",
	letra: "Letra por letra",
	palavra: "Palavra por palavra",
	bloco: "Bloco inteiro",
	gigante: "Palavra gigante",
	legenda: "Legenda falada",
	titulo: "Fonte de título",
	texto: "Fonte de texto",
	toque: "Toque",
	vento: "Vento",
	estalo: "Estalo",
	subida: "Subida",
	digital: "Digital",
	gota: "Gota",
	linha: "Linha",
	seta: "Seta",
	estrela: "Estrela",
	triangulo: "Triângulo",
	anel: "Anel",
	balao: "Balão",
	extra1: "Cor 4",
	extra2: "Cor 5",
	extra3: "Cor 6",
	pulso: "Pulso eletrônico",
	calma: "Calma",
	"poster-editorial": "Pôster editorial",
	"colagem-grafica": "Colagem gráfica",
	tracar: "Traçar à mão",
	orbitar: "Orbitar",
	maquina: "Máquina de escrever",
	piscada: "Piscada",
	"circulo-mao": "Círculo à mão",
	"seta-mao": "Seta à mão",
	"estrela-mao": "Estrela à mão",
	"raios-mao": "Raios à mão",
	"xis-mao": "Xis à mão",
	"coracao-mao": "Coração à mão",
	espiral: "Espiral",
	ziguezague: "Ziguezague",
	rabisco: "Rabisco",
	duotone: "Duotone",
	risografia: "Risografia",
	gravura: "Gravura antiga",
	"papel-camadas": "Papel em camadas",
	recortada: "Colagem recortada",
	cor: "Cor",
	tamanho: "Tamanho",
	caixa: "Caixa",
	sublinhado: "Sublinhado",
	pontos: "Pontos",
	linhas: "Linhas",
	quadriculado: "Quadriculado",
	rasgado: "Papel rasgado",
	tesoura: "Tesoura",
	limpo: "Corte limpo",
	brilhos: "Brilhos",
	"tipografia-animada": "Tipografia animada",
	...Object.fromEntries(Object.entries(my).map(([e, t]) => [e, t.nome]))
}, X = (e) => ({
	tipo: "opcoes",
	ops: _2[e],
	nomes: f3
}), Z = (e, t, n = "") => ({
	tipo: "faixa",
	lim: e4[e],
	passo: t,
	un: n
}), p3 = (e, t = {}, n = []) => ({
	tipo: "opcoes",
	ops: [...n, ..._2[e]],
	nomes: {
		...f3,
		...t
	}
}), m3 = {
	esquerda: "Esquerda",
	centro: "Centro",
	direita: "Direita"
}, h3 = {
	cima: "Para cima",
	baixo: "Para baixo",
	esquerda: "Para a esquerda",
	direita: "Para a direita"
}, Q = [
	"texto",
	"imagem",
	"forma"
], g3 = {
	tipo: "tempo",
	lim: e4.tempo,
	passo: .05,
	un: "s"
}, _3 = [
	"halftone",
	"risografia",
	"gravura",
	"rabisco",
	"papel-camadas"
], $ = (e) => !!e.imagem, e6 = (e) => e.forma.tipo !== "nenhuma", t6 = (e) => !!(e.imagem || e.texto.linha.trim() || e.texto.destaque.trim()), n6 = [
	{
		id: "linha",
		grupo: "Texto",
		rotulo: "Frase",
		campo: "texto.linha",
		tipo: "texto",
		max: q.linha,
		soCena: !0
	},
	{
		id: "destaque",
		grupo: "Texto",
		rotulo: "Palavra em destaque",
		campo: "texto.destaque",
		tipo: "texto",
		max: q.destaque,
		soCena: !0
	},
	{
		id: "etiqueta",
		grupo: "Texto",
		rotulo: "Etiqueta do topo",
		campo: "etiqueta",
		tipo: "texto",
		max: q.etiqueta,
		soCena: !0
	},
	{
		id: "fantasma",
		grupo: "Texto",
		rotulo: "Palavra gigante ao fundo",
		campo: "fantasma",
		tipo: "texto",
		max: q.fantasma,
		soCena: !0
	},
	{
		id: "tamanho",
		grupo: "Texto",
		rotulo: "Tamanho",
		campo: "texto.tamanho",
		...Z("textoTamanho", .05, "×")
	},
	{
		id: "modoTexto",
		grupo: "Texto",
		rotulo: "Como o texto aparece",
		campo: "texto.modo",
		...X("modoTexto"),
		rever: "entrada"
	},
	{
		id: "fonteTexto",
		grupo: "Texto",
		rotulo: "Fonte",
		campo: "texto.fonte",
		tipo: "fonte"
	},
	{
		id: "corLinha",
		grupo: "Texto",
		rotulo: "Cor da frase",
		campo: "texto.cor",
		tipo: "corRef",
		auto: !0,
		visivel: (e) => !!e.texto.linha.trim() || e.texto.modo === "legenda"
	},
	{
		id: "corForte",
		grupo: "Texto",
		rotulo: "Cor do destaque",
		campo: "texto.corDestaque",
		tipo: "corRef",
		auto: !0,
		visivel: (e) => !!e.texto.destaque.trim() || e.texto.modo === "legenda"
	},
	{
		id: "realce",
		grupo: "Texto",
		rotulo: "Como o destaque aparece",
		campo: "texto.realce",
		...X("realce"),
		visivel: (e, t) => t?.estilo.animacao !== "colagem-grafica" && !!e.texto.destaque.trim() && e.texto.modo !== "legenda"
	},
	{
		id: "textoLargura",
		grupo: "Texto",
		rotulo: "Largura do texto",
		campo: "texto.largura",
		...Z("textoLargura", 10, "px")
	},
	{
		id: "textoX",
		grupo: "Texto",
		rotulo: "Posição na horizontal",
		campo: "texto.x",
		...Z("textoX", 10, "px")
	},
	{
		id: "textoY",
		grupo: "Texto",
		rotulo: "Altura na tela",
		campo: "texto.y",
		...Z("textoY", 10, "px")
	},
	{
		id: "entrada",
		grupo: "Movimento",
		rotulo: "Entrada",
		campo: "movimento.entrada",
		...X("entrada"),
		rever: "entrada",
		visivel: t6
	},
	{
		id: "direcao",
		grupo: "Movimento",
		rotulo: "De onde vem",
		campo: "movimento.direcao",
		...X("direcao"),
		rever: "entrada",
		visivel: (e) => t6(e) && [
			"subir-desfoque",
			"girar-queda",
			"deslizar"
		].includes(e.movimento.entrada)
	},
	{
		id: "curva",
		grupo: "Movimento",
		rotulo: "Curva",
		campo: "movimento.curva",
		...X("curva"),
		rever: "entrada",
		visivel: (e) => t6(e) || e6(e)
	},
	{
		id: "bezier",
		grupo: "Movimento",
		rotulo: "Desenho da curva",
		campo: "movimento.bezier",
		tipo: "curva",
		rever: "entrada",
		visivel: (e) => e.movimento.curva === "livre"
	},
	{
		id: "intensidade",
		grupo: "Movimento",
		rotulo: "Intensidade",
		campo: "movimento.intensidade",
		...Z("intensidade", .05, "×"),
		rever: "entrada",
		visivel: t6
	},
	{
		id: "velocidade",
		grupo: "Movimento",
		rotulo: "Velocidade",
		campo: "movimento.velocidade",
		...Z("velocidade", .05, "×"),
		rever: "entrada",
		visivel: t6
	},
	{
		id: "atraso",
		grupo: "Movimento",
		rotulo: "Atraso entre palavras",
		campo: "movimento.atraso",
		...Z("atraso", 5, "ms"),
		rever: "entrada",
		visivel: (e) => !!(e.texto.linha.trim() || e.texto.destaque.trim().length > 1)
	},
	{
		id: "pulso",
		grupo: "Movimento",
		rotulo: "Batida da letra na música",
		campo: "texto.pulso",
		...Z("pulso", .1, "×"),
		rever: "cena",
		visivel: (e, t) => t?.estilo.animacao === "tipografia-animada" && !!e.texto.destaque.trim()
	},
	{
		id: "balanco",
		grupo: "Movimento",
		rotulo: "Balanço da letra",
		campo: "texto.balanco",
		...Z("balanco", .1, "×"),
		rever: "cena",
		visivel: (e, t) => t?.estilo.animacao === "tipografia-animada" && !!e.texto.destaque.trim()
	},
	{
		id: "camera",
		grupo: "Câmera e transição",
		rotulo: "Câmera",
		campo: "camera.tipo",
		...X("camera"),
		rever: "cena"
	},
	{
		id: "cameraInt",
		grupo: "Câmera e transição",
		rotulo: "Força da câmera",
		campo: "camera.intensidade",
		...Z("cameraIntensidade", .05, "×"),
		rever: "cena",
		visivel: (e) => e.camera.tipo !== "nenhuma"
	},
	{
		id: "transicao",
		grupo: "Câmera e transição",
		rotulo: "Como a cena entra",
		campo: "transicao.tipo",
		...X("transicao"),
		rever: "entrada",
		visivel: (e, t, n = 1) => n > 0
	},
	{
		id: "transicaoDur",
		grupo: "Câmera e transição",
		rotulo: "Duração da transição",
		campo: "transicao.duracao",
		...Z("transicaoDuracao", .05, "s"),
		rever: "entrada",
		visivel: (e, t, n = 1) => n > 0 && e.transicao.tipo !== "corte"
	},
	{
		id: "duracao",
		grupo: "Câmera e transição",
		rotulo: "Duração da cena",
		campo: "duracao",
		...Z("duracao", .25, "s")
	},
	{
		id: "tratamento",
		grupo: "Imagem",
		rotulo: "Tratamento",
		campo: "imagem.tratamento",
		...X("tratamento"),
		visivel: $
	},
	{
		id: "ponto",
		grupo: "Imagem",
		rotulo: "Tamanho do ponto",
		campo: "imagem.ponto",
		...Z("ponto", 1, "px"),
		visivel: (e) => _3.includes(e.imagem?.tratamento ?? "")
	},
	{
		id: "contorno",
		grupo: "Imagem",
		rotulo: "Contorno de recorte",
		campo: "imagem.contorno",
		...Z("contorno", 1, "px"),
		visivel: $
	},
	{
		id: "fundoVerde",
		grupo: "Imagem",
		rotulo: "Remoção do fundo verde",
		campo: "imagem.fundoVerde",
		...Z("fundoVerde", .05),
		visivel: $
	},
	{
		id: "cobrir",
		grupo: "Imagem",
		rotulo: "Cobrir a tela inteira",
		campo: "imagem.cobrir",
		tipo: "liga",
		visivel: $
	},
	{
		id: "veu",
		grupo: "Imagem",
		rotulo: "Véu sobre a imagem",
		campo: "imagem.veu",
		...Z("veu", .05),
		visivel: (e) => !!e.imagem?.cobrir
	},
	{
		id: "imgX",
		grupo: "Imagem",
		rotulo: "Posição horizontal",
		campo: "imagem.x",
		...Z("imagemX", 10, "px"),
		visivel: $
	},
	{
		id: "imgY",
		grupo: "Imagem",
		rotulo: "Posição vertical",
		campo: "imagem.y",
		...Z("imagemY", 10, "px"),
		visivel: $
	},
	{
		id: "escala",
		grupo: "Imagem",
		rotulo: "Escala",
		campo: "imagem.escala",
		...Z("imagemEscala", .02, "×"),
		visivel: $
	},
	{
		id: "rotacao",
		grupo: "Imagem",
		rotulo: "Rotação",
		campo: "imagem.rotacao",
		...Z("rotacao", 1, "°"),
		visivel: $
	},
	...[
		"topo",
		"base",
		"esq",
		"dir"
	].map((e) => ({
		id: "recorte-" + e,
		grupo: "Imagem",
		rotulo: "Cortar " + {
			topo: "em cima",
			base: "embaixo",
			esq: "à esquerda",
			dir: "à direita"
		}[e],
		campo: "imagem.recorte." + e,
		...Z("recorte", .01),
		visivel: $
	})),
	{
		id: "sonsAuto",
		grupo: "Som",
		rotulo: "Efeitos automáticos",
		campo: "sonsAuto",
		tipo: "liga",
		rever: "cena"
	},
	{
		id: "vozInicio",
		grupo: "Som",
		rotulo: "Começo da fala",
		campo: "voz.inicio",
		...Z("vozInicio", .05, "s"),
		rever: "cena",
		visivel: (e) => !!e.voz
	},
	{
		id: "fundo",
		grupo: "Fundo e formas",
		rotulo: "Cor do fundo",
		campo: "fundo",
		tipo: "corRef",
		auto: !1
	},
	{
		id: "textura",
		grupo: "Fundo e formas",
		rotulo: "Textura do fundo",
		campo: "textura",
		...X("textura")
	},
	{
		id: "luz",
		grupo: "Fundo e formas",
		rotulo: "Brilho atrás da imagem",
		campo: "luz",
		...Z("luz", .05)
	},
	{
		id: "forma",
		grupo: "Fundo e formas",
		rotulo: "Forma",
		campo: "forma.tipo",
		...X("forma")
	},
	{
		id: "formaCor",
		grupo: "Fundo e formas",
		rotulo: "Cor da forma",
		campo: "forma.cor",
		tipo: "corRef",
		auto: !1,
		visivel: e6
	},
	{
		id: "formaTam",
		grupo: "Fundo e formas",
		rotulo: "Tamanho da forma",
		campo: "forma.tamanho",
		...Z("formaTamanho", 10, "px"),
		visivel: e6
	},
	{
		id: "particulas",
		grupo: "Fundo e formas",
		rotulo: "Partículas",
		campo: "particulas",
		...X("particulas"),
		rever: "cena"
	},
	{
		id: "efeito",
		grupo: "Fundo e formas",
		rotulo: "Som extra da cena",
		campo: "efeito",
		...X("efeito"),
		rever: "cena"
	}
], r6 = (e, t) => [
	{
		id: "opacidade",
		grupo: "Aparência",
		rotulo: "Opacidade",
		campo: "opacidade",
		...Z("opacidade", .01)
	},
	{
		id: "inicio",
		grupo: "Tempo",
		rotulo: "Começa em",
		campo: "inicio",
		...g3,
		rever: "cena"
	},
	{
		id: "fim",
		grupo: "Tempo",
		rotulo: "Termina em",
		campo: "fim",
		...g3,
		rever: "cena"
	},
	{
		id: "enfase",
		grupo: t,
		rotulo: "Ênfase",
		campo: "enfase.tipo",
		...X("enfase"),
		rever: "cena"
	},
	{
		id: "enfaseInt",
		grupo: t,
		rotulo: "Força da ênfase",
		campo: "enfase.intensidade",
		...Z("intensidade", .05, "×"),
		rever: "cena",
		visivel: (e) => e.enfase.tipo !== "nenhuma"
	},
	{
		id: "enfaseVel",
		grupo: t,
		rotulo: "Velocidade da ênfase",
		campo: "enfase.velocidade",
		...Z("velocidade", .05, "×"),
		rever: "cena",
		visivel: (e) => e.enfase.tipo !== "nenhuma"
	},
	{
		id: "saida",
		grupo: e,
		rotulo: "Saída",
		campo: "saida.tipo",
		...X("saida"),
		rever: "cena"
	},
	{
		id: "saidaDir",
		grupo: e,
		rotulo: "Para onde vai",
		campo: "saida.direcao",
		...p3("direcao", h3),
		rever: "cena",
		visivel: (e) => ["deslizar", "cair"].includes(e.saida.tipo)
	},
	{
		id: "saidaDur",
		grupo: e,
		rotulo: "Duração da saída",
		campo: "saida.duracao",
		...Z("movDuracao", .05, "s"),
		rever: "cena",
		visivel: (e) => e.saida.tipo !== "nenhuma"
	},
	{
		id: "saidaInt",
		grupo: e,
		rotulo: "Intensidade da saída",
		campo: "saida.intensidade",
		...Z("intensidade", .05, "×"),
		rever: "cena",
		visivel: (e) => [
			"crescer",
			"deslizar",
			"cair"
		].includes(e.saida.tipo)
	},
	{
		id: "saidaCurva",
		grupo: e,
		rotulo: "Curva da saída",
		campo: "saida.curva",
		...X("curva"),
		rever: "cena",
		visivel: (e) => e.saida.tipo !== "nenhuma"
	},
	{
		id: "saidaBezier",
		grupo: e,
		rotulo: "Desenho da curva de saída",
		campo: "saida.bezier",
		tipo: "curva",
		rever: "cena",
		visivel: (e) => e.saida.tipo !== "nenhuma" && e.saida.curva === "livre"
	}
], i6 = (e) => [{
	id: "rotacao",
	grupo: "Aparência",
	rotulo: "Rotação",
	campo: "rotacao",
	...Z("rotacao", 1, "°")
}, ...r6("Saída", "Ênfase")].filter((t) => e !== "imagem" || t.id !== "rotacao").map((t) => ({
	...t,
	id: `${e}-${t.id}`,
	campo: `partes.${e}.${t.campo}`,
	visivel: "visivel" in t && t.visivel ? (n) => t.visivel(n.partes[e]) : void 0
})), a6 = [
	{
		id: "conteudo",
		tipos: ["texto"],
		grupo: "Texto",
		rotulo: "Texto",
		campo: "texto",
		tipo: "texto",
		max: q.item
	},
	{
		id: "modo",
		tipos: ["texto"],
		grupo: "Texto",
		rotulo: "Como o texto aparece",
		campo: "modo",
		...X("modoItem"),
		rever: "cena"
	},
	{
		id: "papel",
		tipos: ["texto"],
		grupo: "Texto",
		rotulo: "Tipo de fonte",
		campo: "papel",
		...X("papelFonte")
	},
	{
		id: "fonte",
		tipos: ["texto"],
		grupo: "Texto",
		rotulo: "Fonte",
		campo: "fonte",
		tipo: "fonte"
	},
	{
		id: "tamanho",
		tipos: ["texto"],
		grupo: "Texto",
		rotulo: "Tamanho da letra",
		campo: "tamanho",
		...Z("itemTamanho", 2, "px")
	},
	{
		id: "alinhar",
		tipos: ["texto"],
		grupo: "Texto",
		rotulo: "Alinhamento",
		campo: "alinhar",
		...p3("alinhar", m3)
	},
	{
		id: "fundoTexto",
		tipos: ["texto"],
		grupo: "Texto",
		rotulo: "Fundo do texto",
		campo: "fundo",
		tipo: "corRef",
		auto: !0,
		nenhum: !0
	},
	{
		id: "atraso",
		tipos: ["texto"],
		grupo: "Texto",
		rotulo: "Atraso entre palavras",
		campo: "atraso",
		...Z("atraso", 5, "ms"),
		rever: "cena",
		visivel: (e) => e.modo !== "bloco" && e.modo !== "legenda"
	},
	{
		id: "forma",
		tipos: ["forma"],
		grupo: "Forma",
		rotulo: "Forma",
		campo: "forma",
		...X("formaItem")
	},
	{
		id: "altura",
		tipos: ["forma"],
		grupo: "Forma",
		rotulo: "Altura",
		campo: "altura",
		...Z("itemLargura", 10, "px")
	},
	{
		id: "largura",
		tipos: ["texto", "forma"],
		grupo: "Posição",
		rotulo: "Largura",
		campo: "largura",
		...Z("itemLargura", 10, "px")
	},
	{
		id: "cor",
		tipos: ["texto", "forma"],
		grupo: "Aparência",
		rotulo: "Cor",
		campo: "cor",
		tipo: "corRef",
		auto: !0
	},
	{
		id: "tratamento",
		tipos: ["imagem"],
		grupo: "Imagem",
		rotulo: "Tratamento",
		campo: "tratamento",
		...X("tratamento")
	},
	{
		id: "ponto",
		tipos: ["imagem"],
		grupo: "Imagem",
		rotulo: "Tamanho do ponto",
		campo: "ponto",
		...Z("ponto", 1, "px"),
		visivel: (e) => _3.includes(e.tratamento)
	},
	{
		id: "contorno",
		tipos: ["imagem"],
		grupo: "Imagem",
		rotulo: "Contorno de recorte",
		campo: "contorno",
		...Z("contorno", 1, "px")
	},
	{
		id: "fundoVerde",
		tipos: ["imagem"],
		grupo: "Imagem",
		rotulo: "Remoção do fundo verde",
		campo: "fundoVerde",
		...Z("fundoVerde", .05)
	},
	...[
		"topo",
		"base",
		"esq",
		"dir"
	].map((e) => ({
		id: "recorte-" + e,
		tipos: ["imagem"],
		grupo: "Imagem",
		rotulo: "Cortar " + {
			topo: "em cima",
			base: "embaixo",
			esq: "à esquerda",
			dir: "à direita"
		}[e],
		campo: "recorte." + e,
		...Z("recorte", .01)
	})),
	{
		id: "x",
		tipos: Q,
		grupo: "Posição",
		rotulo: "Posição horizontal",
		campo: "x",
		...Z("itemX", 5, "px")
	},
	{
		id: "y",
		tipos: Q,
		grupo: "Posição",
		rotulo: "Posição vertical",
		campo: "y",
		...Z("itemY", 5, "px")
	},
	{
		id: "escala",
		tipos: Q,
		grupo: "Posição",
		rotulo: "Escala",
		campo: "escala",
		...Z("itemEscala", .02, "×")
	},
	{
		id: "rotacao",
		tipos: Q,
		grupo: "Posição",
		rotulo: "Rotação",
		campo: "rotacao",
		...Z("rotacao", 1, "°")
	},
	{
		id: "profundidade",
		tipos: Q,
		grupo: "Posição",
		rotulo: "Quanto segue a câmera",
		campo: "profundidade",
		...Z("profundidade", .05),
		rever: "cena",
		visivel: (e, t) => !t || t.camera.tipo !== "nenhuma"
	},
	{
		id: "entrada",
		tipos: Q,
		grupo: "Entrada",
		rotulo: "Entrada",
		campo: "entrada.tipo",
		...X("entrada"),
		rever: "cena"
	},
	{
		id: "entradaDir",
		tipos: Q,
		grupo: "Entrada",
		rotulo: "De onde vem",
		campo: "entrada.direcao",
		...X("direcao"),
		rever: "cena",
		visivel: (e) => e.modo !== "legenda" && [
			"subir-desfoque",
			"girar-queda",
			"deslizar"
		].includes(e.entrada.tipo)
	},
	{
		id: "entradaDur",
		tipos: Q,
		grupo: "Entrada",
		rotulo: "Duração da entrada",
		campo: "entrada.duracao",
		...Z("movDuracao", .05, "s"),
		rever: "cena",
		visivel: (e) => e.entrada.tipo !== "nenhuma"
	},
	{
		id: "entradaInt",
		tipos: Q,
		grupo: "Entrada",
		rotulo: "Intensidade",
		campo: "entrada.intensidade",
		...Z("intensidade", .05, "×"),
		rever: "cena",
		visivel: (e) => e.modo !== "legenda" && !["nenhuma", "surgir"].includes(e.entrada.tipo)
	},
	{
		id: "entradaCurva",
		tipos: Q,
		grupo: "Entrada",
		rotulo: "Curva",
		campo: "entrada.curva",
		...X("curva"),
		rever: "cena",
		visivel: (e) => e.entrada.tipo !== "nenhuma"
	},
	{
		id: "entradaBezier",
		tipos: Q,
		grupo: "Entrada",
		rotulo: "Desenho da curva",
		campo: "entrada.bezier",
		tipo: "curva",
		rever: "cena",
		visivel: (e) => e.entrada.curva === "livre" && e.entrada.tipo !== "nenhuma"
	},
	...r6("Saída", "Ênfase").map((e) => ({
		...e,
		tipos: Q
	})),
	{
		id: "som",
		tipos: Q,
		grupo: "Som",
		rotulo: "Som na entrada",
		campo: "som",
		...p3("som", {
			papel: "Papel",
			nenhum: "Sem som"
		}, ["auto", "nenhum"]),
		rever: "cena"
	}
], o6 = [
	{
		id: "papel",
		grupo: "Cores",
		rotulo: "Papel",
		campo: "paleta.papel",
		tipo: "cor"
	},
	{
		id: "tinta",
		grupo: "Cores",
		rotulo: "Tinta",
		campo: "paleta.tinta",
		tipo: "cor"
	},
	{
		id: "corDestaque",
		grupo: "Cores",
		rotulo: "Destaque",
		campo: "paleta.destaque",
		tipo: "cor"
	},
	{
		id: "fontes",
		grupo: "Letras e textura",
		rotulo: "Par de fontes",
		campo: "fontes",
		...X("fontes")
	},
	{
		id: "grao",
		grupo: "Letras e textura",
		rotulo: "Grão do filme",
		campo: "estilo.grao",
		...Z("grao", .05)
	},
	{
		id: "sombra",
		grupo: "Letras e textura",
		rotulo: "Sombra dos recortes",
		campo: "estilo.sombra",
		...Z("sombra", .1)
	},
	{
		id: "musica",
		grupo: "Som",
		rotulo: "Trilha",
		campo: "audio.musica",
		...X("trilha"),
		visivel: (e, t) => !t?.audio.arquivo
	},
	{
		id: "musicaInicio",
		grupo: "Som",
		rotulo: "Começo da música enviada",
		campo: "audio.arquivoInicio",
		...Z("musicaInicio", .5, "s"),
		visivel: (e, t) => !!t?.audio.arquivo
	},
	{
		id: "voz",
		grupo: "Som",
		rotulo: "Volume da voz",
		campo: "audio.voz",
		...Z("volume", .05, "×"),
		visivel: (e, t) => !t || t.cenas.some((e) => e.voz)
	},
	{
		id: "trilha",
		grupo: "Som",
		rotulo: "Volume da trilha",
		campo: "audio.trilha",
		...Z("volume", .05, "×")
	},
	{
		id: "efeitos",
		grupo: "Som",
		rotulo: "Volume dos efeitos",
		campo: "audio.efeitos",
		...Z("volume", .05, "×")
	},
	{
		id: "bpm",
		grupo: "Som",
		rotulo: "Andamento",
		campo: "audio.bpm",
		...Z("bpm", 1, "BPM"),
		visivel: (e, t) => !t?.audio.arquivo || t.estilo.animacao === "tipografia-animada"
	}
], 
// src/nucleo/montagem.ts
s6 = F().regex(/^#[0-9a-fA-F]{6}$/), c6 = (e) => V(e), l6 = B({
	versao: H(1).default(1),
	id: F().default(""),
	titulo: F(),
	tema: F(),
	roteiroProprio: F().optional(),
	objetivo: V([
		"vender",
		"ensinar",
		"divulgar",
		"contar"
	]).default("divulgar"),
	estilo: e0((e) => typeof e == "string" ? uy(e) : e, c6(_2.estilo)),
	desenho: F().transform(ey).refine((e) => e === "texto-formas" || hv.some((t) => t.id === e), "Desenho desconhecido"),
	opcoes: g_(F(), F()).default({}),
	opcoesDesenho: g_(F(), F()).default({}),
	estiloTexto: V([
		"palavra",
		"bloco",
		"gigante",
		"legenda"
	]).optional(),
	paleta: B({
		papel: s6,
		tinta: s6,
		destaque: s6
	}),
	fontes: c6(_2.fontes),
	formato: H("9:16").default("9:16"),
	duracaoMedia: L().min(5).max(180).default(30),
	imagens: V(["automatico", "manual"]).default("manual"),
	voz: B({
		modo: V([
			"elevenlabs",
			"gravacao",
			"sem"
		]),
		quem: z(B({
			id: F(),
			nome: F(),
			voz: F().optional()
		})).default([])
	}).default({
		modo: "sem",
		quem: []
	}),
	marca: B({
		arroba: F().optional(),
		chamada: F().optional()
	}).default({}),
	criadoEm: F().optional()
}), u6 = B({
	versao: H(1).default(1),
	revisao: L().int().default(1),
	titulo: F().default(""),
	cenas: z(B({
		id: F().regex(/^[a-z0-9-]{1,24}$/),
		fala: F().default(""),
		quem: F().default("narrador"),
		linha: F().max(q.linha).default(""),
		destaque: F().max(q.destaque).default(""),
		etiqueta: F().max(q.etiqueta).optional(),
		imagem: F().nullable().default(null),
		movimento: F().default(""),
		duracaoPrevista: L().optional()
	})).min(1)
}), d6 = B({
	arquivo: F(),
	duracao: L().positive(),
	texto: F().default(""),
	exato: R().default(!1),
	palavras: z(e3).default([])
}), f6 = (e) => e.trim() ? e.trim().split(/\s+/).length : 0, p6 = (e, t) => .3 * (f6(e) + f6(t)) + .5, m6 = (e) => e.trim() ? e.trim().length / 14 + .25 : 0, h6 = {
	titulo: "Prévia",
	tema: "",
	estilo: "poster-editorial",
	desenho: "foto-grao",
	fontes: Object.keys(my)[0],
	paleta: {
		papel: "#ece6d8",
		tinta: "#14110f",
		destaque: "#e8431f"
	},
	voz: { modo: "elevenlabs" }
};
function g6(e, t) {
	let n = u6.parse(e), r = l6.safeParse(t), i = _6({
		pedido: r.success ? r.data : h6,
		roteiro: n
	});
	return {
		segundos: +r2(i).total.toFixed(2),
		cenas: n.cenas.length,
		imagens: n.cenas.filter((e) => e.imagem).length,
		caracteres: n.cenas.reduce((e, t) => e + t.fala.length, 0),
		porCena: Object.fromEntries(i.cenas.map((e) => [e.id, e.duracao]))
	};
}
function _6(e) {
	let t = l6.parse(e.pedido), n = u6.parse(e.roteiro), r = dy(t.estilo), i = n.cenas.length - 1, a = t.desenho === "texto-formas" && !r.desenhosRecomendados.includes("texto-formas") ? r.desenhoPadrao : t.desenho, o = [...t.id || t.titulo].reduce((e, t) => Math.imul(e, 31) + t.charCodeAt(0) | 0, 7) >>> 8, s = n3.parse({
		versao: 2,
		titulo: n.titulo || t.titulo,
		semente: o,
		formato: {
			tipo: "9:16",
			largura: 1080,
			altura: 1920,
			fps: 30
		},
		estilo: {
			animacao: r.id,
			grao: .4,
			desenho: a,
			base: ny(a),
			ponto: t.opcoesDesenho.ponto ?? "medio"
		},
		paleta: {
			...t.paleta,
			extras: []
		},
		fontes: t.fontes,
		audio: {
			musica: r.trilha,
			bpm: 120,
			trilha: .9,
			efeitos: .6,
			voz: 1
		},
		cenas: n.cenas.map((n, r) => {
			let a = ((t) => (e.imagens ?? []).find((e) => e.replace(/^imagens\//, "").replace(/\.\w+$/, "") === t))(n.id) ?? (n.imagem ? `imagens/${n.id}.png` : null), o = e.vozes?.[n.id] ? d6.parse(e.vozes[n.id]) : null;
			return a3(n.id, {
				etiqueta: (r === i && i > 0 && t.marca.arroba ? t.marca.arroba : n.etiqueta ?? "").slice(0, q.etiqueta),
				texto: {
					linha: n.linha,
					destaque: n.destaque,
					x: 60,
					y: 374,
					tamanho: 1,
					alturaMax: 480
				},
				imagem: a ? {
					arquivo: a,
					x: 540,
					y: 1290,
					escala: .94,
					rotacao: 0,
					tratamento: "original",
					ponto: 12,
					contorno: 0,
					fundoVerde: .6
				} : null,
				fala: n.fala,
				quem: n.quem,
				voz: o ? {
					arquivo: o.arquivo,
					duracao: o.duracao,
					inicio: .1,
					palavras: o.palavras
				} : null
			});
		})
	});
	if (h2(s, r.id, a, t.opcoes), t.estiloTexto && t.estiloTexto !== "palavra") for (let e of s.cenas) e.texto.modo = t.estiloTexto;
	let c = s.cenas;
	for (let e of c) e.voz && e.transicao.tipo !== "corte" && (e.voz.inicio = +(e.transicao.duracao * .55).toFixed(2));
	let l = c.some((e) => e.voz) || t.voz.modo !== "sem", u = c.map((e) => {
		let t = l2({
			...e,
			voz: null
		}), n = (t.tDestaques[0] ?? t.tPalavras[0] ?? 0) + p6(e.texto.linha, e.texto.destaque);
		return Math.max(1.5, n, e.voz ? e.voz.inicio + e.voz.duracao + .3 : 0, !e.voz && e.fala && l ? (e.transicao.tipo === "corte" ? .1 : e.transicao.duracao * .55) + m6(e.fala) + .3 : 0);
	}), d = u.reduce((e, t) => e + t, 0), f = l ? 1 : Math.min(1.8, Math.max(1, t.duracaoMedia / d)), p = l ? .1 : .5;
	return c.forEach((e, t) => {
		e.duracao = +Math.min(e4.duracao[1], Math.max(e4.duracao[0], Math.ceil(u[t] * f / p - .35) * p)).toFixed(2), e.duracao < u[t] && (e.duracao = +(e.duracao + p).toFixed(2));
	}), i > 0 && c[i].duracao < 2.5 && (c[i].duracao = 2.5), s.audio.trilha = l ? .8 : .95, s.audio.efeitos = l ? .5 : .7, n3.parse(s);
}
function eb(e) {
	let t = n3.safeParse(e);
	if (!t.success) return t.error.issues.map((e) => ({
		grave: !0,
		problema: `${e.path.join(".")}: ${e.message}`
	}));
	let n = t.data, r = [], i = (e) => e.toFixed(1).replace(".", ",");
	e2(n.paleta.papel, n.paleta.tinta) < 4.5 && r.push({
		grave: !1,
		problema: `Contraste baixo entre papel e tinta: ${i(e2(n.paleta.papel, n.paleta.tinta))}:1. O mínimo indicado é 4,5:1.`
	}), n.cenas.forEach((e) => {
		let t = l2({
			...e,
			voz: null
		}), a = p6(e.texto.linha, e.texto.destaque) - (e.duracao - (t.tDestaques[0] ?? t.tPalavras[0] ?? 0));
		(e.texto.linha || e.texto.destaque) && a > .1 && r.push({
			grave: !1,
			cena: e.id,
			problema: `Tempo curto para ler: faltam cerca de ${i(a)} s.`
		}), e.voz && e.voz.inicio + e.voz.duracao > e.duracao + .05 && r.push({
			grave: !0,
			cena: e.id,
			problema: `A fala não cabe: passa ${i(e.voz.inicio + e.voz.duracao - e.duracao)} s do fim da cena.`
		}), e.fala && !e.voz && n.cenas.some((e) => e.voz) && r.push({
			grave: !1,
			cena: e.id,
			problema: "Esta cena tem fala, mas ainda não tem áudio."
		}), e.imagem || e.texto.linha || e.texto.destaque || e.itens.some((e) => !e.oculto) || r.push({
			grave: !0,
			cena: e.id,
			problema: "Cena vazia: sem texto e sem imagem."
		});
		for (let t of e.itens) if (t.tipo === "texto" && !t.oculto && t.texto && t.modo !== "legenda") {
			let n = c2(e, t), a = .3 * f6(t.texto) + .5 - (n.fim - n.t0);
			a > .1 && r.push({
				grave: !1,
				cena: e.id,
				problema: `Tempo curto para ler "${t.texto.slice(0, 24)}": faltam cerca de ${i(a)} s.`
			});
		}
		e.texto.y < n4.topo && r.push({
			grave: !1,
			cena: e.id,
			problema: "O texto sai da área segura do topo."
		});
	});
	let a = new Set(n.cenas.slice(1).map((e) => e.transicao.tipo));
	return a.size > 5 && r.push({
		grave: !1,
		problema: `São ${a.size} tipos de transição. O indicado é de 3 a 5.`
	}), r2(n).total > 180 && r.push({
		grave: !1,
		problema: "O vídeo passa de 3 minutos."
	}), r;
}
// src/nucleo/modelos.ts
var tb = [
	{
		id: "padrao",
		nome: "Título em cima",
		descricao: "Texto no topo e imagem embaixo"
	},
	{
		id: "texto-embaixo",
		nome: "Título embaixo",
		descricao: "Imagem no alto e texto na parte de baixo"
	},
	{
		id: "imagem-grande",
		nome: "Imagem dominante",
		descricao: "Imagem enorme e texto curto por cima"
	},
	{
		id: "so-texto",
		nome: "Só texto",
		descricao: "Palavra gigante, sem imagem"
	},
	{
		id: "citacao",
		nome: "Citação",
		descricao: "Frase centralizada com aspas grandes"
	},
	{
		id: "lista",
		nome: "Lista",
		descricao: "Título e três itens que entram em sequência"
	},
	{
		id: "numero",
		nome: "Número",
		descricao: "Um número enorme com explicação"
	},
	{
		id: "comparar",
		nome: "Antes e depois",
		descricao: "Duas metades com rótulos"
	},
	{
		id: "legenda",
		nome: "Legenda falada",
		descricao: "Imagem no centro e a fala acompanhando a voz"
	},
	{
		id: "chamada",
		nome: "Chamada final",
		descricao: "Título e botão que pulsa"
	}
];
function nb(e, t, n) {
	let r = e.cenas.find((e) => e.id === t);
	if (!r) return {
		valores: {},
		novos: []
	};
	let i = {}, a = [], o = (e, n) => {
		i[`cenas.${t}.${e}`] = n;
	}, s = new Set(r.itens.map((e) => e.id)), c = (e) => {
		let t = e.id, n = 2;
		for (; s.has(t);) t = `${e.id}-${n++}`;
		s.add(t), a.push(o3({
			...e,
			id: t
		}));
	}, l = (e, t, n = "padrao", r = 1) => {
		o("texto.x", 60), o("texto.y", e), o("texto.alturaMax", t), o("texto.modo", n), o("texto.tamanho", r), o("partes.texto.oculto", !1);
	}, u = (e, t, n) => {
		r.imagem && (o("imagem.x", e), o("imagem.y", t), o("imagem.escala", n), o("partes.imagem.oculto", !1));
	}, d = (e, t = 800) => {
		o("forma.tipo", e), o("forma.tamanho", t), o("forma.dx", 0), o("forma.dy", 0);
	}, f = () => {
		r.imagem && o("partes.imagem.oculto", !0), o("forma.tipo", "nenhuma");
	};
	switch (n) {
		case "padrao":
			l(374, 480), u(540, 1380, .94);
			break;
		case "texto-embaixo":
			l(1010, 400), u(540, 700, .72), r.forma.tipo !== "nenhuma" && d(r.forma.tipo, 640);
			break;
		case "imagem-grande":
			l(374, 300, "padrao", .8), u(540, 1200, 1.45), o("forma.tipo", "nenhuma");
			break;
		case "so-texto":
			f(), l(480, 900, "gigante");
			break;
		case "citacao":
			f(), l(700, 620), c({
				id: "aspas",
				tipo: "texto",
				texto: "“",
				x: 190,
				y: 560,
				tamanho: 420,
				largura: 400,
				modo: "bloco",
				cor: "destaque",
				fundo: "nenhum",
				entrada: { tipo: "impacto" }
			});
			break;
		case "lista":
			f(), l(374, 300), [
				"Primeiro ponto",
				"Segundo ponto",
				"Terceiro ponto"
			].forEach((e, t) => {
				c({
					id: `marca-${t + 1}`,
					tipo: "forma",
					forma: "circulo",
					x: 120,
					y: 900 + t * 190,
					largura: 64,
					altura: 64,
					cor: "destaque",
					inicio: .6 + t * .5
				}), c({
					id: `ponto-${t + 1}`,
					tipo: "texto",
					texto: e,
					papel: "texto",
					x: 600,
					y: 900 + t * 190,
					largura: 800,
					tamanho: 72,
					alinhar: "esquerda",
					inicio: .65 + t * .5,
					entrada: { tipo: "deslizar" }
				});
			});
			break;
		case "numero":
			f(), l(1130, 300, "padrao", .8), c({
				id: "numero",
				tipo: "texto",
				texto: "3",
				x: 540,
				y: 760,
				tamanho: 600,
				largura: 960,
				modo: "letra",
				cor: "destaque",
				fundo: "nenhum",
				entrada: {
					tipo: "crescer",
					curva: "back.out"
				},
				enfase: { tipo: "pulsar" }
			});
			break;
		case "comparar":
			f(), l(374, 260, "padrao", .8), c({
				id: "metade",
				tipo: "forma",
				forma: "quadrado",
				x: 810,
				y: 1330,
				largura: 540,
				altura: 1220,
				cor: "destaque",
				profundidade: 0,
				entrada: {
					tipo: "deslizar",
					direcao: "direita"
				}
			}), ["Antes", "Depois"].forEach((e, t) => c({
				id: t ? "depois" : "antes",
				tipo: "texto",
				texto: e,
				x: t ? 810 : 270,
				y: 900,
				largura: 460,
				tamanho: 120,
				fundo: "tinta",
				cor: "papel",
				inicio: .4 + t * .5
			})), o("ordem", [
				"metade",
				"forma",
				"imagem",
				"texto"
			]);
			break;
		case "legenda":
			l(374, 300), o("partes.texto.oculto", !0), u(540, 830, .9), c({
				id: "legenda",
				tipo: "texto",
				modo: "legenda",
				x: 540,
				y: 1370,
				largura: 900,
				tamanho: 96
			});
			break;
		case "chamada": l(420, 520), r.imagem && u(540, 1200, .55), o("forma.tipo", "nenhuma"), c({
			id: "botao",
			tipo: "texto",
			texto: "Saiba mais",
			x: 540,
			y: 1440,
			tamanho: 84,
			largura: 700,
			modo: "bloco",
			fundo: "destaque",
			inicio: .7,
			entrada: {
				tipo: "crescer",
				curva: "back.out"
			},
			enfase: { tipo: "pulsar" }
		});
	}
	return {
		valores: i,
		novos: a
	};
}
export { n4 as AREA_SEGURA, r3 as Ajustes, n6 as CONTROLES_DA_CENA, a6 as CONTROLES_DO_ITEM, o6 as CONTROLES_DO_VIDEO, i4 as CORES, t2 as CURVAS, t3 as CenaEsquema, hv as DESENHOS, cy as ESTILOS, my as FONTES, t4 as FORMATOS, m4 as ItemEsquema, e4 as LIMITES, q as MAXIMOS, tb as MODELOS_DE_CENA, _2 as OPCOES, hy as PALETAS, g4 as PARTES, e3 as Palavra, l6 as Pedido, n3 as Receita, u6 as Roteiro, _4 as SomEsquema, ay as TAMANHOS, gv as TEXTO_FORMAS, ly as TODOS_OS_ESTILOS, d6 as VozDaCena, l2 as agenda, c2 as agendaItem, i3 as ajustesVazios, d3 as aplicarAjustes, nb as aplicarModelo, ny as baseDoDesenho, s3 as camadas, a3 as cenaVazia, e2 as contraste, i6 as controlesDaParte, c3 as corDe, o3 as criarItem, n2 as curvaDe, ty as desenhoDe, dy as estiloDe, u2 as eventos, ey as idDoDesenho, uy as idDoEstilo, ry as imagensARefazer, s2 as legenda, u3 as lerCaminho, r2 as linhaDoTempo, _y as luminancia, _6 as montarReceita, U as opcao, oy as opcoesDoDesenho, py as opcoesValidas, fy as padroesDoEstilo, sy as pedidoDaImagem, g6 as preverRoteiro, m6 as tempoDeFala, p6 as tempoDeLeitura, g2 as trocarEstilo, eb as validarReceita, h2 as vestir };
