// node_modules/zod/v4/core/util.js
function ie(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function rt(e, t = "|") {
	return e.map((e) => ne(e)).join(t);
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
	if (C.jitless || typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare")) return !1;
	try {
		return Function(""), !0;
	} catch {
		return !1;
	}
});
function g(e) {
	if (h(e) === !1) return !1;
	let t = e.constructor;
	if (t === void 0 || typeof t != "function") return !0;
	let n = t.prototype;
	return h(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
}
function _(e) {
	return g(e) ? { ...e } : Array.isArray(e) ? [...e] : e instanceof Map ? new Map(e) : e instanceof Set ? new Set(e) : e;
}
var te = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function v(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function y(e, t, n) {
	let r = new e._zod.constr(t ?? e._zod.def);
	return (!t || n?.parent) && (r._zod.parent = e), r;
}
function b(e) {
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
function ne(e) {
	return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
var re = {
	safeint: [-(2 ** 53 - 1), 2 ** 53 - 1],
	int32: [-0x80000000, 0x7fffffff],
	uint32: [0, 0xffffffff],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}, e = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function ae(e, t) {
	let n = c(e), r = [];
	for (let e of Reflect.ownKeys(t)) {
		if (!Object.getOwnPropertyDescriptor(n, e)?.enumerable) throw Error(`Unrecognized key: "${String(e)}"`);
		t[e] && r.push(e);
	}
	return r;
}
function oe(e, t) {
	let n = {};
	return d(n, e, Reflect.ownKeys(c(e))), function(e, t) {
		for (let n of Reflect.ownKeys(t)) {
			let r = Object.getOwnPropertyDescriptor(t, n);
			r.enumerable && (r.get ? l(e, n, () => t[n]) : u(e, n, r.value));
		}
	}(n, t), n;
}
function se(e, t, n, r = "partial") {
	let i = t._zod.def.checks;
	if (i && i.length > 0) throw Error(`.${r}() cannot be used on object schemas containing refinements`);
	let a = n ? new Set(ae(t, n)) : void 0, o = {};
	return d(o, t, Reflect.ownKeys(c(t)), e && ((t, n) => a && !a.has(n) ? t : new e({
		type: "optional",
		innerType: t
	}))), y(t, f(t._zod.def, {
		shape: o,
		checks: []
	}));
}
function x(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function ce(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function le(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function ue(e) {
	return typeof e == "string" ? e : e?.message;
}
function de(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function fe(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function pe(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : ue(e.inst?._zod.def?.error?.(e)) ?? ue(a?.(e)) ?? ue(t?.error?.(e)) ?? ue(n.customError?.(e)) ?? ue(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
var me = /[\uD800-\uDBFF]/;
function he(e) {
	let t = e.length;
	if (!me.test(e)) return t;
	let n = t;
	for (let r = 0; r < t - 1; r++) (e.charCodeAt(r) & 64512) == 55296 && (e.charCodeAt(r + 1) & 64512) == 56320 && (n--, r++);
	return n;
}
function ge(e) {
	return Array.isArray(e) ? "array" : typeof e == "string" ? "string" : "unknown";
}
function _e(e) {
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
function et(...e) {
	let [t, n, r] = e;
	return typeof t == "string" ? {
		message: t,
		code: "custom",
		input: n,
		inst: r
	} : { ...t };
}
function tt(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function nt(e, t, n) {
	return tt(e, t, n, !1);
}
/*@__NO_SIDE_EFFECTS__*/
function t(e, t) {
	for (let n in e) {
		let r = e[n];
		Object.defineProperty(t, n, {
			configurable: !0,
			enumerable: !0,
			get() {
				return tt(this, n, r(this));
			},
			set(e) {
				tt(this, n, e);
			}
		});
	}
	return t;
}
function it(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : tt(this, t, n.bind(this));
		},
		set(e) {
			tt(this, t, e);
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
var pt = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
}, mt = class extends Error {
	constructor(e) {
		super(`Encountered unidirectional transform during encode: ${e}`), this.name = "ZodEncodeError";
	}
};
(n = globalThis).__zod_globalConfig ?? (n.__zod_globalConfig = {});
var C = globalThis.__zod_globalConfig;
function ht(e) {
	return e && Object.assign(C, e), C;
}
var gt = {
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
}, _t = {
	value: void 0,
	enumerable: !1
}, en = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), tn = /* @__PURE__ */ r("$ZodError", (e, t) => {
	e.name = "$ZodError", _t.value = t, Object.defineProperty(e, "issues", _t), _t.value = void 0, Object.defineProperty(e, "message", gt);
	let n = Object.getPrototypeOf(e);
	en.has(n) || (en.add(n), Object.defineProperty(n, "toString", {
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
function nn(e, t, n) {
	return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, {
		value: n(),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : e[t] = n()), e[t];
}
function rn(e, t = (e) => e.message) {
	let n = {}, r = [];
	for (let i of e.issues) i.path.length > 0 ? nn(n, i.path[0], () => []).push(t(i)) : r.push(t(i));
	return {
		formErrors: r,
		fieldErrors: n
	};
}
function an(e, t = (e) => e.message) {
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
function on(e, t) {
	return {
		callee: t?.callee ?? e,
		Err: t?.Err
	};
}
var sn = (e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new pt();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => pe(e, o, ht())));
			throw m(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, cn = (e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => pe(e, o, ht())));
			throw m(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, ln = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new pt();
	return a.issues.length ? un(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
};
function un(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => pe(e, n, ht()))), n = t = void 0), r;
		},
		set error(e) {
			r = e, n = t = void 0;
		}
	};
}
var dn = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? un(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
}, fn = /* @__PURE__ */ Symbol.for("zod.compile.invalid"), pn = /* @__PURE__ */ Symbol.for("zod.compile.fallback"), mn = ((e, t, n) => {
	let r = e._zod.bag.validator;
	if (r !== void 0) {
		if (r(t) !== fn) return !0;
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
		if (i ? (r[pn] = !0, a = i({
			value: t,
			issues: []
		}, r)) : a = e._zod.run({
			value: t,
			issues: []
		}, r), a instanceof Promise) throw new pt();
		return a.issues.length === 0;
	}(e, t, n);
}), hn = async (e, t, n) => {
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
}, gn = (e) => {
	let t = sn(e), n = (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return t(e, r, o, on(n, a));
	};
	return n;
}, _n = (e) => {
	let t = sn(e), n = (e, r, i, a) => t(e, r, i, on(n, a));
	return n;
}, er = (e) => {
	let t = cn(e), n = async (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return await t(e, r, o, on(n, a));
	};
	return n;
}, tr = (e) => {
	let t = cn(e), n = async (e, r, i, a) => await t(e, r, i, on(n, a));
	return n;
}, 
// node_modules/zod/v4/core/regexes.js
nr = /^[cC][0-9a-z]{6,}$/, rr = /^[0-9a-z]+$/, ir = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/, ar = /^[0-9a-vA-V]{20}$/, or = /^[A-Za-z0-9]{27}$/, sr = /^[a-zA-Z0-9_-]{21}$/, cr = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, lr = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, ur = (e) => e ? RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, dr = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, fr = "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$", pr = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, mr = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, hr = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, gr = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, _r = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, ei = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/, ti = /^https?$/, ni = /^\+[1-9]\d{6,14}$/, ri = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))", ii = /*@__PURE__*/ function(e) {
	return RegExp(`^${e}$`);
}(ri);
function ai(e) {
	let t = "(?:[01]\\d|2[0-3]):[0-5]\\d";
	return typeof e.precision == "number" ? e.precision === -1 ? `${t}` : e.precision === 0 ? `${t}:[0-5]\\d` : `${t}:[0-5]\\d\\.\\d{${e.precision}}` : e.seconds ? `${t}:[0-5]\\d(?:\\.\\d+)?` : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
var oi = /^[\s\S]{0,}$/, si = /^-?\d+$/, ci = /^-?\d+(?:\.\d+)?$/, li = /^(?:true|false)$/i, ui = /^[^A-Z]*$/, di = /^[^a-z]*$/, 
// node_modules/zod/v4/core/checks.js
w = /*@__PURE__*/ r("$ZodCheck", (e, t) => {
	var n;
	e._zod ??= {}, e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), fi = (e) => {
	let t = e.value;
	return t != null && t.length !== void 0;
}, pi = {
	number: "number",
	bigint: "bigint",
	object: "date"
}, mi = /*@__PURE__*/ r("$ZodCheckLessThan", (e, t) => {
	w.init(e, t);
	let n = pi[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value <= t.value : r.value < t.value) || r.issues.push({
			origin: pi[typeof r.value] ?? n,
			code: "too_big",
			maximum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), hi = /*@__PURE__*/ r("$ZodCheckGreaterThan", (e, t) => {
	w.init(e, t);
	let n = pi[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
			origin: pi[typeof r.value] ?? n,
			code: "too_small",
			minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), gi = /*@__PURE__*/ r("$ZodCheckMultipleOf", (e, t) => {
	w.init(e, t), e._zod.check = (n) => {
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
}), _i = /*@__PURE__*/ r("$ZodCheckNumberFormat", (e, t) => {
	w.init(e, t), t.format = t.format || "float64";
	let n = t.format?.includes("int"), r = n ? "int" : "number", [i, a] = re[t.format];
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
}), ea = /*@__PURE__*/ r("$ZodCheckMaxLength", (e, t) => {
	var n;
	w.init(e, t), (n = e._zod.def).when ?? (n.when = fi), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i > t.maximum ? he(r) : i) <= t.maximum) return;
		let a = ge(r);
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
}), ta = /*@__PURE__*/ r("$ZodCheckMinLength", (e, t) => {
	var n;
	w.init(e, t), (n = e._zod.def).when ?? (n.when = fi), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i >= t.minimum && i < t.minimum * 2 ? he(r) : i) >= t.minimum) return;
		let a = ge(r);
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
}), na = /*@__PURE__*/ r("$ZodCheckLengthEquals", (e, t) => {
	var n;
	w.init(e, t), (n = e._zod.def).when ?? (n.when = fi), e._zod.check = (n) => {
		let r = n.value, i = r.length, a = typeof r == "string" && i >= t.length && i <= t.length * 2 ? he(r) : i;
		if (a === t.length) return;
		let o = ge(r), s = a > t.length;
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
}), ra = /*@__PURE__*/ r("$ZodCheckStringFormat", (e, t) => {
	var n, r;
	w.init(e, t), t.pattern ? (n = e._zod).check ?? (n.check = (n) => {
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
}), ia = /*@__PURE__*/ r("$ZodCheckRegex", (e, t) => {
	ra.init(e, t), e._zod.check = (n) => {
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
}), aa = /*@__PURE__*/ r("$ZodCheckLowerCase", (e, t) => {
	t.pattern ??= ui, ra.init(e, t);
}), oa = /*@__PURE__*/ r("$ZodCheckUpperCase", (e, t) => {
	t.pattern ??= di, ra.init(e, t);
}), sa = /*@__PURE__*/ r("$ZodCheckIncludes", (e, t) => {
	w.init(e, t);
	let n = v(t.includes);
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
}), ca = /*@__PURE__*/ r("$ZodCheckStartsWith", (e, t) => {
	w.init(e, t);
	let n = RegExp(`^${v(t.prefix)}.*`);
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
}), la = /*@__PURE__*/ r("$ZodCheckEndsWith", (e, t) => {
	w.init(e, t);
	let n = RegExp(`.*${v(t.suffix)}$`);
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
}), ua = /*@__PURE__*/ r("$ZodCheckOverwrite", (e, t) => {
	w.init(e, t), e._zod.check = (e) => {
		e.value = t.tx(e.value);
	};
}), 
// node_modules/zod/v4/core/doc.js
da = class {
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
fa = {
	major: 4,
	minor: 6,
	patch: 7
}, 
// node_modules/zod/v4/core/schemas.js
T = /*@__PURE__*/ r("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = fa;
	let r = e._zod.def.checks, i = e._zod.traits.has("$ZodCheck") ? [e, ...r ?? []] : r?.length ? [...r] : [];
	for (let t of i) for (let n of t._zod.onattach) n(e);
	if (i.length === 0) (n = e._zod).deferred ?? (n.deferred = []), e._zod.deferred?.push(() => {
		e._zod.run = e._zod.parse;
	});
	else {
		let t = (t, n, r) => {
			if (t.memo) return t;
			let i = x(t), a;
			for (let o of n) {
				if (o._zod.def.when) {
					if (ce(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new pt();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (fe(t.issues, n, e), i ||= x(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					fe(t.issues, n, e), i ||= x(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (x(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new pt();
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
				if (a.async === !1) throw new pt();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return nt(this, "~standard", ha(this));
	},
	set "~standard"(e) {
		tt(this, "~standard", e);
	}
}), pa = (e, t) => e.issues.length ? { issues: e.issues.map((e) => pe(e, t, ht())) } : { value: e.value };
async function ma(e, t) {
	let n = { async: !0 };
	return pa(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function ha(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return pa(r, n);
			} catch {}
			return ma(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var ga = /*@__PURE__*/ r("$ZodString", (e, t) => {
	T.init(e, t), e._zod.pattern = t.pattern ?? oi, e._zod.parse = (n, r) => {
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
}), E = /*@__PURE__*/ r("$ZodStringFormat", (e, t) => {
	ra.init(e, t), ga.init(e, t);
}), _a = /*@__PURE__*/ r("$ZodGUID", (e, t) => {
	t.pattern ??= lr, E.init(e, t);
}), eo = /*@__PURE__*/ r("$ZodUUID", (e, t) => {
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
		t.pattern ??= ur(e);
	} else t.pattern ??= ur();
	E.init(e, t);
}), to = /*@__PURE__*/ r("$ZodEmail", (e, t) => {
	t.pattern ??= dr, E.init(e, t);
});
function no(e) {
	try {
		return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(e) : (new URL(e), !0);
	} catch {
		return !1;
	}
}
function ro(e, t) {
	return !("normalize" in t) && !("hostname" in t) && !("protocol" in t) ? no(e) || 2 : function(e, t) {
		if (!t.normalize && t.protocol?.source === ti.source && !/^https?:\/\//i.test(e)) return 1;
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
var io = /[\t\n\r]/g;
function ao(e) {
	return e.replace(io, "");
}
function oo(e, t) {
	return t.lastIndex = 0, t.test(e.hostname);
}
function so(e, t) {
	return t.lastIndex = 0, t.test(e.protocol.endsWith(":") ? e.protocol.slice(0, -1) : e.protocol);
}
var co = /*@__PURE__*/ r("$ZodURL", (e, t) => {
	E.init(e, t), e._zod.check = (n) => {
		try {
			let r = n.value.trim(), i = ro(r, t);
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
				n.value = ao(r);
				return;
			}
			t.hostname && !oo(i, t.hostname) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: t.hostname.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), t.protocol && !so(i, t.protocol) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: t.protocol.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), n.value = t.normalize ? i.href : ao(r);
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
}), lo = /*@__PURE__*/ r("$ZodEmoji", (e, t) => {
	t.pattern ??= new RegExp(fr, "u"), E.init(e, t);
}), uo = /*@__PURE__*/ r("$ZodNanoID", (e, t) => {
	if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1)) throw Error(`Invalid nanoid length: ${t.length}`);
	t.pattern ??= t.length === void 0 ? sr : function(e) {
		return RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
	}(t.length), E.init(e, t);
}), fo = /*@__PURE__*/ r("$ZodCUID", (e, t) => {
	t.pattern ??= nr, E.init(e, t);
}), po = /*@__PURE__*/ r("$ZodCUID2", (e, t) => {
	t.pattern ??= rr, E.init(e, t);
}), mo = /*@__PURE__*/ r("$ZodULID", (e, t) => {
	t.pattern ??= ir, E.init(e, t);
}), ho = /*@__PURE__*/ r("$ZodXID", (e, t) => {
	t.pattern ??= ar, E.init(e, t);
}), go = /*@__PURE__*/ r("$ZodKSUID", (e, t) => {
	t.pattern ??= or, E.init(e, t);
}), _o = /*@__PURE__*/ r("$ZodISODateTime", (e, t) => {
	t.pattern ??= function(e) {
		let t = ["Z"];
		e.offset && t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
		let n = `${ai({
			precision: e.precision,
			seconds: !0
		})}(?:${t.join("|")})`, r = e.local ? `${n}|${ai({ precision: e.precision })}` : n;
		return RegExp(`^${ri}T(?:${r})$`);
	}(t), E.init(e, t);
}), es = /*@__PURE__*/ r("$ZodISODate", (e, t) => {
	t.pattern ??= ii, E.init(e, t);
}), ts = /*@__PURE__*/ r("$ZodISOTime", (e, t) => {
	t.pattern ??= function(e) {
		return RegExp(`^${ai(e)}$`);
	}(t), E.init(e, t);
}), ns = /*@__PURE__*/ r("$ZodISODuration", (e, t) => {
	t.pattern ??= cr, E.init(e, t);
}), rs = /*@__PURE__*/ r("$ZodIPv4", (e, t) => {
	t.pattern ??= pr, E.init(e, t);
}), is = /^[0-9a-fA-F:.]+$/;
function as(e) {
	return is.test(e) ? no(`http://[${e}]`) : !1;
}
var os = /*@__PURE__*/ r("$ZodIPv6", (e, t) => {
	t.pattern ??= mr, E.init(e, t), e._zod.check = (n) => {
		as(n.value) || n.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), ss = /*@__PURE__*/ r("$ZodCIDRv4", (e, t) => {
	t.pattern ??= hr, E.init(e, t);
}), cs = /*@__PURE__*/ r("$ZodCIDRv6", (e, t) => {
	t.pattern ??= gr, E.init(e, t), e._zod.check = (n) => {
		(function(e) {
			let t = e.split("/");
			if (t.length !== 2) return !1;
			let [n, r] = t;
			if (!r) return !1;
			let i = Number(r);
			return `${i}` !== r || i < 0 || i > 128 ? !1 : as(n);
		})(n.value) || n.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
});
function ls(e) {
	if (e === "") return !0;
	if (/\s/.test(e) || e.length % 4 != 0) return !1;
	try {
		return atob(e), !0;
	} catch {
		return !1;
	}
}
var us = /^[0-9a-zA-Z+/]*={0,2}$/, ds = /*@__PURE__*/ r("$ZodBase64", (e, t) => {
	t.pattern ??= us, E.init(e, t), e._zod.check = (n) => {
		ls(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), fs = /^[A-Za-z0-9_-]*$/, ps = /*@__PURE__*/ r("$ZodBase64URL", (e, t) => {
	t.pattern ??= fs, E.init(e, t), e._zod.check = (n) => {
		(function(e) {
			if (!fs.test(e)) return !1;
			let t = e.replace(/[-_]/g, (e) => e === "-" ? "+" : "/");
			return ls(t.padEnd(Math.ceil(t.length / 4) * 4, "="));
		})(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), ms = /*@__PURE__*/ r("$ZodE164", (e, t) => {
	t.pattern ??= ni, E.init(e, t);
});
function hs(e, t = null) {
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
var gs = /*@__PURE__*/ r("$ZodJWT", (e, t) => {
	E.init(e, t), e._zod.check = (n) => {
		hs(n.value, t.alg) || n.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), _s = /*@__PURE__*/ r("$ZodNumber", (e, t) => {
	T.init(e, t), e._zod.pattern = ci, e._zod.parse = (n, r) => {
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
}), ec = /*@__PURE__*/ r("$ZodNumberFormat", (e, t) => {
	_i.init(e, t), _s.init(e, t);
}), tc = /*@__PURE__*/ r("$ZodBoolean", (e, t) => {
	T.init(e, t), e._zod.pattern = li, e._zod.parse = (n, r) => {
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
}), nc = /*@__PURE__*/ r("$ZodUnknown", (e, t) => {
	T.init(e, t), e._zod.parse = (e) => e;
}), rc = /*@__PURE__*/ r("$ZodNever", (e, t) => {
	T.init(e, t), e._zod.parse = (t, n) => (t.issues.push({
		expected: "never",
		code: "invalid_type",
		input: t.value,
		inst: e
	}), t);
}), ic = (e) => Array.isArray(e) ? e.length : -1;
function ac(e, t, n) {
	e.issues.length && t.issues.push(...le(n, e.issues)), t.value[n] = e.value;
}
var oc = /*@__PURE__*/ r("$ZodArray", (e, t) => {
	T.init(e, t);
	let n = C.memoizer;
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
			if (c instanceof Promise) o.push(c.then((t) => ac(t, r, e)));
			else if (ac(c, r, e), s && c.issues.length !== 0 && x(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, function(e, t) {
		let n = de(e._zod.def.checks);
		if (!n.length) return;
		let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
		e._zod.parse = (n, a) => {
			let o = t(n.value);
			if (o > r && !a?.skipChecks && a?.direction !== "backward") {
				for (let [t, r] of de(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
					let t = n.issues.length;
					return r._zod.check(n), n.issues[t].continue = !1, fe(n.issues, t, e), n;
				}
			}
			return i(n, a);
		};
	}(e, ic);
});
function sc(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...le(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var cc = [];
function lc(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : cc, i = r.length ? [...t, ...r] : t;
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
function uc(e, t, n, r, i, a, o) {
	let s = [], c = i.keySet, l = i.catchall._zod, u = l.def.type, d = l.optin, f = l.optout, p = 0;
	for (let i in t) {
		if (o && n.issues.length !== p) {
			if (x(n, p)) break;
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
		a instanceof Promise ? e.push(a.then((e) => sc(e, n, i, t, d, f))) : sc(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var dc = /*@__PURE__*/ r("$ZodObject", (e, t) => {
	T.init(e, t);
	let n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
	if (r) {
		let e = () => {
			let n = { ...r };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = r, Object.defineProperty(t, "shape", { get: e });
	}
	let a = i(() => lc(t));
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
	let s = h, c = t.catchall, l, u = C.memoizer;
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
				if (x(t, f)) break;
				f = t.issues.length;
			}
			if (e === "__proto__") continue;
			let a = o[e], s = a._zod.optin, c = a._zod.optout, l = a._zod.run({
				value: r[e],
				issues: []
			}, n);
			l instanceof Promise ? i.push(l.then((n) => sc(n, t, e, r, s, c))) : sc(l, t, e, r, s, c);
		}
		return c ? uc(i, r, t, n, a.value, e, d === !0) : i.length ? Promise.all(i).then(() => t) : t;
	};
}), fc = /*@__PURE__*/ r("$ZodObjectJIT", (e, t) => {
	dc.init(e, t);
	let n = e._zod.parse, r = i(() => lc(t)), a = C.memoizer, o = (t) => {
		let n = r.value, i = n.symbolKeys, o = new da(["payload", "ctx"], {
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
	}, s, c = h, l = !C.jitless, u = l && ee.value, d = t.catchall, f;
	e._zod.parse = (i, a) => {
		f ??= r.value;
		let p = i.value;
		return c(p) ? l && u && a?.async === !1 && a.jitless !== !0 ? (s ||= o(t.shape), i = s(i, a), d ? uc([], p, i, a, f, e, a?.abortEarly === !0) : i) : n(i, a) : (i.issues.push({
			expected: "object",
			code: "invalid_type",
			input: p,
			inst: e
		}), i);
	};
});
function pc(e, t, n, r) {
	for (let n of e) if (n.issues.length === 0) return t.value = n.value, t;
	let i = e.filter((e) => !x(e));
	return i.length === 1 ? (t.value = i[0].value, i[0]) : (t.issues.push({
		code: "invalid_union",
		input: t.value,
		inst: n,
		errors: e.map((e) => e.issues.map((e) => pe(e, r, ht())))
	}), t);
}
var mc = /*@__PURE__*/ r("$ZodUnion", (e, t) => {
	T.init(e, t), S(e, "optin", (e) => e.def.options.some((e) => e._zod.optin === "defaulted") ? "defaulted" : e.def.options.some((e) => e._zod.optin !== void 0) ? "optional" : void 0), S(e, "optout", (e) => e.def.options.some((e) => e._zod.optout === "optional") ? "optional" : void 0), S(e, "values", (e) => {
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
		return a ? Promise.all(o).then((t) => pc(t, r, e, i)) : pc(o, r, e, i);
	};
}), hc = /*@__PURE__*/ r("$ZodIntersection", (e, t) => {
	T.init(e, t), e._zod.parse = (e, n) => {
		let r = e.value, i = t.left._zod.run({
			value: r,
			issues: []
		}, n), a = t.right._zod.run({
			value: r,
			issues: []
		}, n);
		return i instanceof Promise || a instanceof Promise ? Promise.all([i, a]).then(([t, n]) => _c(e, t, n)) : _c(e, i, a);
	};
});
function gc(e, t) {
	if (e === t || e instanceof Date && t instanceof Date && +e == +t) return {
		valid: !0,
		data: e
	};
	if (g(e) && g(t)) {
		let n = Object.keys(t), r = Object.keys(e).filter((e) => n.indexOf(e) !== -1), i = {
			...e,
			...t
		};
		Object.prototype.hasOwnProperty.call(i, "__proto__") && delete i.__proto__;
		for (let n of r) {
			if (n === "__proto__") continue;
			let r = gc(e[n], t[n]);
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
			let i = gc(e[r], t[r]);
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
function _c(e, t, n) {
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
	let c = gc(t.value, n.value);
	if (!c.valid) {
		if (x(e)) return e;
		throw Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
	}
	return e.value = c.data, e;
}
var el = /*@__PURE__*/ r("$ZodTuple", (e, t) => {
	T.init(e, t);
	let n = t.items, r = C.memoizer;
	r?.attach(e), e._zod.parse = (i, a) => {
		let o = i.value;
		if (!Array.isArray(o)) return i.issues.push({
			input: o,
			inst: e,
			expected: "tuple",
			code: "invalid_type"
		}), i;
		i.value = r ? r.alloc(e, i, [], a) : [];
		let s = [], c = tl(n, "optin"), l = tl(n, "optout");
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
			})) : (u[e] = t, d && !f && t.issues.length && (f = x(t)));
		}
		if (t.rest && !f) {
			let e = n.length - 1, r = o.slice(n.length), c = i.issues.length;
			for (let n of r) {
				if (d && i.issues.length !== c) {
					if (x(i, c)) break;
					c = i.issues.length;
				}
				e++;
				let r = t.rest._zod.run({
					value: n,
					issues: []
				}, a);
				r instanceof Promise ? s.push(r.then((t) => nl(t, i, e))) : nl(r, i, e);
			}
		}
		return s.length ? Promise.all(s).then(() => rl(u, i, n, o, l)) : rl(u, i, n, o, l);
	};
});
function tl(e, t) {
	for (let n = e.length - 1; n >= 0; n--) if (!(t === "optin" ? e[n]._zod.optin !== void 0 : e[n]._zod.optout === "optional")) return n + 1;
	return 0;
}
function nl(e, t, n) {
	e.issues.length && t.issues.push(...le(n, e.issues)), t.value[n] = e.value;
}
function rl(e, t, n, r, i) {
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
			t.issues.push(...le(a, o.issues));
		}
		t.value[a] = o.value;
	}
	for (let e = t.value.length - 1; e >= r.length && n[e]._zod.optout === "optional" && t.value[e] === void 0; e--) t.value.length = e;
	return t;
}
var il = /*@__PURE__*/ r("$ZodRecord", (e, t) => {
	T.init(e, t);
	let n = C.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!g(a)) return r.issues.push({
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
						issues: s.issues.map((e) => pe(e, i, ht())),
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
					e.issues.length && r.issues.push(...le(n, e.issues)), r.value[l] = e.value;
				})) : (u.issues.length && r.issues.push(...le(n, u.issues)), r.value[l] = u.value);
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
				if (typeof n == "string" && ci.test(n) && l.issues.length) {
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
						issues: l.issues.map((e) => pe(e, i, ht())),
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
					e.issues.length && r.issues.push(...le(n, e.issues)), r.value[u] = e.value;
				})) : (d.issues.length && r.issues.push(...le(n, d.issues)), r.value[u] = d.value);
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
}), al = /*@__PURE__*/ r("$ZodEnum", (e, t) => {
	T.init(e, t);
	let n = ie(t.entries), r = new Set(n);
	e._zod.values = r, S(e, "pattern", (e) => {
		let t = ie(e.def.entries).filter((e) => te.has(typeof e));
		return RegExp(t.length ? `^(${t.map((e) => v(e.toString())).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (t, i) => {
		let a = t.value;
		return r.has(a) || t.issues.push({
			code: "invalid_value",
			values: n,
			input: a,
			inst: e
		}), t;
	};
}), ol = /*@__PURE__*/ r("$ZodLiteral", (e, t) => {
	T.init(e, t);
	let n = new Set(t.values);
	e._zod.values = n, S(e, "pattern", (e) => {
		let t = e.def.values;
		return RegExp(t.length ? `^(${t.map((e) => typeof e == "string" ? v(e) : e ? v(e.toString()) : String(e)).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (r, i) => {
		let a = r.value;
		return n.has(a) || r.issues.push({
			code: "invalid_value",
			values: t.values,
			input: a,
			inst: e
		}), r;
	};
}), sl = /*@__PURE__*/ r("$ZodTransform", (e, t) => {
	T.init(e, t), e._zod.optin = "optional", C.memoizer?.guard(e), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new mt(e.constructor.name);
		let i = t.transform(n.value, n);
		if (r.async) return (i instanceof Promise ? i : Promise.resolve(i)).then((e) => (n.value = e, n));
		if (i instanceof Promise) throw new pt();
		return n.value = i, n;
	};
});
function cl(e, t) {
	return e.value = t.issues.length ? void 0 : t.value, e;
}
var ll = /*@__PURE__*/ r("$ZodOptional", (e, t) => {
	T.init(e, t), S(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", S(e, "values", (e) => {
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
			return r instanceof Promise ? r.then((t) => cl(e, t)) : cl(e, r);
		}
		return t.innerType._zod.run(e, n);
	};
}), ul = /*@__PURE__*/ r("$ZodExactOptional", (e, t) => {
	ll.init(e, t), S(e, "values", (e) => e.def.innerType._zod.values), S(e, "pattern", (e) => e.def.innerType._zod.pattern), e._zod.parse = (e, n) => t.innerType._zod.run(e, n);
}), dl = /*@__PURE__*/ r("$ZodNullable", (e, t) => {
	T.init(e, t), S(e, "optin", (e) => e.def.innerType._zod.optin), S(e, "optout", (e) => e.def.innerType._zod.optout), S(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${a(t.source)}|null)$`) : void 0;
	}), S(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
}), fl = /*@__PURE__*/ r("$ZodDefault", (e, t) => {
	T.init(e, t), e._zod.optin = "defaulted", S(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		if (e.value === void 0) return e.value = t.defaultValue, e;
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => pl(e, t)) : pl(r, t);
	};
});
function pl(e, t) {
	return e.value === void 0 && (e.value = t.defaultValue), e;
}
var ml = /*@__PURE__*/ r("$ZodPrefault", (e, t) => {
	T.init(e, t), e._zod.optin = "defaulted", S(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => (n.direction === "backward" || e.value === void 0 && (e.value = t.defaultValue), t.innerType._zod.run(e, n));
}), hl = /*@__PURE__*/ r("$ZodNonOptional", (e, t) => {
	T.init(e, t), S(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? new Set([...t].filter((e) => e !== void 0)) : void 0;
	}), e._zod.parse = (n, r) => {
		let i = t.innerType._zod.run(n, r);
		return i instanceof Promise ? i.then((t) => gl(t, e)) : gl(i, e);
	};
});
function gl(e, t) {
	return !e.issues.length && e.value === void 0 && e.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: e.value,
		inst: t
	}), e;
}
function _l(e, t, n, r) {
	return t.issues.length ? e.value = n.catchValue({
		...t,
		value: e.value,
		error: { issues: t.issues.map((e) => pe(e, r, ht())) },
		input: e.value
	}) : (e.value = t.value, t.memo && (e.memo = !0)), e;
}
var eu = /*@__PURE__*/ r("$ZodCatch", (e, t) => {
	T.init(e, t), S(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), S(e, "optout", (e) => e.def.innerType._zod.optout), S(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run({
			value: e.value,
			issues: []
		}, n);
		return r instanceof Promise ? r.then((r) => _l(e, r, t, n)) : _l(e, r, t, n);
	};
}), tu = /*@__PURE__*/ r("$ZodPipe", (e, t) => {
	T.init(e, t), S(e, "values", (e) => e.def.in._zod.values), S(e, "optin", (e) => e.def.in._zod.optin), S(e, "optout", (e) => e.def.out._zod.optout), S(e, "propValues", (e) => e.def.in._zod.propValues), e._zod.parse = (e, n) => {
		if (n.direction === "backward") {
			let r = t.out._zod.run(e, n);
			return r instanceof Promise ? r.then((e) => nu(e, t.in, n)) : nu(r, t.in, n);
		}
		let r = t.in._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => nu(e, t.out, n)) : nu(r, t.out, n);
	};
});
function nu(e, t, n) {
	return e.issues.some((e) => e.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({
		value: e.value,
		issues: e.issues
	}, n);
}
var ru = /*@__PURE__*/ r("$ZodPreprocess", (e, t) => {
	tu.init(e, t);
}), iu = /*@__PURE__*/ r("$ZodReadonly", (e, t) => {
	T.init(e, t), S(e, "propValues", (e) => e.def.innerType._zod.propValues), S(e, "values", (e) => e.def.innerType._zod.values), S(e, "optin", (e) => e.def.innerType?._zod?.optin), S(e, "optout", (e) => e.def.innerType?._zod?.optout), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then(au) : au(r);
	};
});
function au(e) {
	return e.memo || (e.value = Object.freeze(e.value)), e;
}
var ou = /*@__PURE__*/ r("$ZodCustom", (e, t) => {
	w.init(e, t), T.init(e, t), e._zod.parse = (e, t) => e, e._zod.check = (n) => {
		let r = n.value, i = t.fn(r);
		if (i instanceof Promise) return i.then((t) => su(t, n, r, e));
		su(i, n, r, e);
	};
});
function su(e, t, n, r) {
	if (!e) {
		let e = {
			code: "custom",
			input: n,
			inst: r,
			path: [...r._zod.def.path ?? []],
			continue: !r._zod.def.abort
		};
		r._zod.def.params && (e.params = r._zod.def.params), t.issues.push(et(e));
	}
}
// node_modules/zod/v4/core/memoizer.js
var cu = class extends Error {
	constructor() {
		super("Cannot parse a reference cycle that closes through a transform"), this.name = "ZodCyclicError";
	}
}, lu = "~memo", uu = [];
function du(e) {
	return typeof e == "object" && !!e;
}
function fu(e) {
	return e.map((e) => e.path ? {
		...e,
		path: e.path.slice()
	} : { ...e });
}
var pu = /*@__PURE__*/ new WeakMap(), mu = 0, hu = 1, gu = 2;
function _u(e, t, n) {
	let r = pu.get(e);
	if (r !== void 0) return r ? gu : mu;
	if (t.has(e)) return gu;
	t.add(e);
	let i = mu, a = (e) => {
		if (i !== gu && e?._zod) {
			let r = _u(e, t, n);
			r > i && (i = r);
		}
	}, o = (e, r) => {
		let i = mu;
		for (let a of Reflect.ownKeys(e)) {
			let o = Object.getOwnPropertyDescriptor(e, a);
			if (r && !o.enumerable) continue;
			let s = o.get ? hu : o.value?._zod ? _u(o.value, t, n) : mu;
			s > i && (i = s);
		}
		return i;
	}, c = (e) => {
		e > i && (i = e);
	}, l = e._zod.def;
	switch (l.type) {
		case "object": {
			let e = s(l);
			c(e ? o(e, !0) : hu), a(l.catchall);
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
			c(r ? _u(r, t, !1) : hu);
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
		return t !== hu && pu.set(e, t === gu), t;
	}(e, i);
}
var ed, td = [], nd = {
	alloc(e, t, n) {
		let r = ed;
		if (!r) return n;
		ed = void 0;
		let i = {
			value: n,
			issues: null
		};
		return r.set(t.value, i), td.push(i), n;
	},
	guard(e) {
		var t;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, n = (e, n) => {
				if (n.direction !== "backward" && function(e, t) {
					let n = e[lu]?.backEdges;
					return n !== void 0 && du(t) && n.has(t);
				}(n, e.value)) throw new cu();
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
					let i = _u(e, /* @__PURE__ */ new Set(), !1);
					if (i === mu) return e._zod.parse = t, e._zod.run === o && (e._zod.run = t), t(s, c);
					i === gu || r ? n = !0 : r = !0;
				}
				let l = s.value;
				if (!du(l)) return t(s, c);
				let u = c[lu], d;
				u || (u = {
					buckets: /* @__PURE__ */ new WeakMap(),
					backEdges: void 0
				}, c[lu] = u), i === c ? d = a : (d = function(e, t) {
					let n = e.buckets.get(t);
					return n || (n = /* @__PURE__ */ new WeakMap(), e.buckets.set(t, n)), n;
				}(u, e), i = c, a = d);
				let f = d.get(l);
				if (f) return s.value = f.value, f.issues ? f.issues.length && s.issues.push(...fu(f.issues)) : (s.memo = !0, u.backEdges ?? (u.backEdges = /* @__PURE__ */ new WeakSet()), u.backEdges.add(f.value)), s;
				ed = d;
				let p = td.length, m = t(s, c);
				ed = void 0;
				let h = td.length > p ? td.pop() : void 0;
				return m instanceof Promise ? m.then((e) => (h && (h.issues = e.issues.length ? fu(e.issues) : uu), e)) : (h && (h.issues = m.issues.length ? fu(m.issues) : uu), m);
			};
			e._zod.parse = o, e._zod.run === t && (e._zod.run = o);
		});
	}
}, 
// node_modules/zod/v4/locales/en.js
rd = () => {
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
			case "invalid_type": return `Invalid input: expected ${i(e.expected)}, received ${i(_e(e.input), e.input)}`;
			case "invalid_value": return e.values.length === 1 ? `Invalid input: expected ${ne(e.values[0])}` : `Invalid option: expected one of ${rt(e.values, "|")}`;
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
id, ad = class {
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
(id = globalThis).__zod_globalRegistry ?? (id.__zod_globalRegistry = new ad());
var od = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function sd(e) {
	return e.checks &&= [...e.checks], e;
}
// @__NO_SIDE_EFFECTS__
function cd(e, t) {
	return new mi({
		check: "less_than",
		...b(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function ld(e, t) {
	return new mi({
		check: "less_than",
		...b(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function ud(e, t) {
	return new hi({
		check: "greater_than",
		...b(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function dd(e, t) {
	return new hi({
		check: "greater_than",
		...b(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function fd(e, t) {
	return new gi({
		check: "multiple_of",
		...b(t),
		value: e
	});
}
// @__NO_SIDE_EFFECTS__
function pd(e, t) {
	return new ea({
		check: "max_length",
		...b(t),
		maximum: e
	});
}
// @__NO_SIDE_EFFECTS__
function md(e, t) {
	return new ta({
		check: "min_length",
		...b(t),
		minimum: e
	});
}
// @__NO_SIDE_EFFECTS__
function hd(e, t) {
	return new na({
		check: "length_equals",
		...b(t),
		length: e
	});
}
// @__NO_SIDE_EFFECTS__
function gd(e) {
	return new ua({
		check: "overwrite",
		tx: e
	});
}
// node_modules/zod/v4/core/to-json-schema.js
function _d(e, ...t) {
	for (let n of t) for (let t of Reflect.ownKeys(n)) Object.prototype.propertyIsEnumerable.call(n, t) && o(e, t, n[t]);
	return e;
}
function ef(e) {
	let t = e?.target ?? "draft-2020-12";
	return t === "draft-4" && (t = "draft-04"), t === "draft-7" && (t = "draft-07"), {
		processors: e.processors ?? {},
		metadataRegistry: e?.metadata ?? od,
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
function tf(e, t, n, r, i) {
	let a = typeof t.unrepresentable == "function" ? t.unrepresentable({
		zodSchema: e,
		path: r.path,
		message: i
	}) : t.unrepresentable;
	if (a === "any") return !1;
	if (a === void 0 || a === "throw") throw Error(i);
	return Object.assign(n, a), !0;
}
function D(e, t, n = {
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
		a && (o.ref ||= a, D(a, t, r), t.seen.get(a).isParent = !0);
	}
	let c = t.metadataRegistry.get(e);
	return c && _d(o.schema, c), t.io === "input" && O(e) && (delete o.schema.examples, delete o.schema.default), t.io === "input" && "_prefault" in o.schema && ((r = o.schema).default ?? (r.default = o.schema._prefault)), delete o.schema._prefault, t.seen.get(e).schema;
}
function nf(e) {
	return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
function rf(e, t) {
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
				ref: `${i("__shared")}#/${r}/${nf(a)}`
			};
		}
		let i = `#/${r}/`;
		if (t[1] === n && !t[1].schema.id) return { ref: "#" };
		let a = t[1].schema.id ?? `__schema${e.counter++}`;
		return {
			defId: a,
			ref: i + nf(a)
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
function af(e) {
	let t = e.anyOf;
	if (!Array.isArray(t) || t.length === 0 || e.type !== void 0) return;
	let n = [];
	for (let e of t) {
		if (!e || typeof e != "object") return;
		af(e);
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
var of = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]), sf = ["oneOf", "anyOf"];
function cf(e) {
	let t = e.additionalProperties;
	return t === void 0 || t === !1 || typeof t != "object" || !t ? null : Object.keys(t).length ? t : null;
}
function lf(e) {
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || n.type !== "object") return null;
		for (let e in n) if (!of.has(e)) return null;
		t.push(n);
	}
	let n = {}, r = /* @__PURE__ */ new Set();
	for (let e of t) {
		for (let r in e.properties) {
			if (Object.prototype.hasOwnProperty.call(n, r)) continue;
			let e = [];
			for (let n of t) {
				let t = n.properties?.[r] ?? cf(n);
				t != null && (e.some((e) => JSON.stringify(e) === JSON.stringify(t)) || e.push(t));
			}
			o(n, r, e.length === 1 ? e[0] : lf(e) ?? { allOf: e });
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
			let t = cf(n);
			t && !e.some((e) => JSON.stringify(e) === JSON.stringify(t)) && e.push(t);
		}
		e.length === 1 ? i.additionalProperties = e[0] : e.length > 1 && (i.additionalProperties = { allOf: e });
	}
	return i;
}
function uf(e) {
	let t = e.allOf;
	if (!Array.isArray(t) || t.length < 2) return;
	for (let t of of) if (t in e) return;
	let n = t.filter((e) => sf.some((t) => Array.isArray(e[t]))), r = null;
	if (!n.length) r = lf(t);
	else {
		let e = n[0], i = sf.find((t) => Array.isArray(e[t]));
		if (Object.keys(e).length !== 1) return;
		let a = t.filter((t) => t !== e), o = e[i].map((e) => lf([...a, e]));
		if (o.some((e) => !e)) return;
		r = { [i]: o };
	}
	r && (delete e.allOf, _d(e, r));
}
function df(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	let r = (t) => {
		let n = e.seen.get(t);
		if (n.ref === null) return;
		let i = n.def ?? n.schema, a = { ...i }, o = n.ref;
		if (n.ref = null, o) {
			r(o);
			let n = e.seen.get(o), s = n.schema;
			if (s.$ref && (e.target === "draft-07" || e.target === "draft-04" || e.target === "openapi-3.0") ? (i.allOf = i.allOf ?? [], i.allOf.push(s)) : _d(i, s), _d(i, a), t._zod.parent === o) for (let e in i) e !== "$ref" && e !== "allOf" && (e in a || delete i[e]);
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
		if (e.target !== "openapi-3.0") for (let t of e.seen.entries()) af(t[1].def ?? t[1].schema);
		for (let t of e.deferred) t();
		if (e.intersections.length) {
			let t = /* @__PURE__ */ new Map();
			for (let n of e.seen.values()) for (let e of [n.schema, n.def]) {
				let n = e?.allOf;
				if (!Array.isArray(n)) continue;
				let r = t.get(n);
				r ? r.push(e) : t.set(n, [e]);
			}
			for (let n of e.intersections) for (let e of t.get(n) ?? []) uf(e);
		}
	}
	let i = {};
	if (e.target === "draft-2020-12" ? i.$schema = "https://json-schema.org/draft/2020-12/schema" : e.target === "draft-07" ? i.$schema = "http://json-schema.org/draft-07/schema#" : e.target === "draft-04" ? i.$schema = "http://json-schema.org/draft-04/schema#" : e.target, e.external?.uri) {
		let n = e.external.registry.get(t)?.id;
		if (!n) throw Error("Schema is missing an `id` property");
		i.$id = e.external.uri(n);
	}
	_d(i, n.defId ? n.schema : n.def ?? n.schema);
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
					input: pf(t, "input", e.processors),
					output: pf(t, "output", e.processors)
				}
			},
			enumerable: !1,
			writable: !1
		}), n;
	} catch {
		throw Error("Error converting schema to JSON.");
	}
}
function O(e, t) {
	let n = t ?? { seen: /* @__PURE__ */ new Set() };
	if (n.seen.has(e)) return !1;
	n.seen.add(e);
	let r = e._zod.def;
	if (r.type === "transform") return !0;
	if (r.type === "array") return O(r.element, n);
	if (r.type === "set") return O(r.valueType, n);
	if (r.type === "lazy") return O(r.getter(), n);
	if (r.type === "promise" || r.type === "optional" || r.type === "nonoptional" || r.type === "nullable" || r.type === "readonly" || r.type === "default" || r.type === "prefault" || r.type === "catch") return O(r.innerType, n);
	if (r.type === "intersection") return O(r.left, n) || O(r.right, n);
	if (r.type === "record" || r.type === "map") return O(r.keyType, n) || O(r.valueType, n);
	if (r.type === "pipe") return e._zod.traits.has("$ZodCodec") ? !0 : O(r.in, n) || O(r.out, n);
	if (r.type === "object") {
		for (let e in r.shape) if (O(r.shape[e], n)) return !0;
		return !1;
	}
	if (r.type === "union") {
		for (let e of r.options) if (O(e, n)) return !0;
		return !1;
	}
	if (r.type === "tuple") {
		for (let e of r.items) if (O(e, n)) return !0;
		return !!(r.rest && O(r.rest, n));
	}
	return !1;
}
var ff = (e, t = {}) => (n) => {
	let r = ef({
		...n,
		processors: t
	});
	return D(e, r), rf(r, e), df(r, e);
}, pf = (e, t, n = {}) => (r) => {
	let { libraryOptions: i, target: a } = r ?? {}, o = ef({
		...i ?? {},
		target: a,
		io: t,
		processors: n
	});
	return D(e, o), rf(o, e), df(o, e);
}, 
// node_modules/zod/v4/core/json-schema-processors.js
mf = (e, t, n) => {
	(e[t] === void 0 || n > e[t]) && (e[t] = n);
}, hf = (e, t, n) => {
	(e[t] === void 0 || n < e[t]) && (e[t] = n);
}, gf = (e, t) => {
	mf(e, "minimum", t), hf(e, "maximum", t);
}, _f = (e, t) => {
	e.multipleOf ??= [], e.multipleOf.includes(t) || e.multipleOf.push(t);
}, ep = (e, t) => {
	e.patterns ??= /* @__PURE__ */ new Set(), e.patterns.add(t);
}, tp = (e, t) => {
	e.mime = e.mime ? e.mime.filter((e) => t.includes(e)) : [...t];
}, np = (e, t) => {
	e.format = t, t.includes("int") && (e.isInt = !0);
}, rp = (e, t) => mf(e, "minimum", t.minimum), ip = (e, t) => hf(e, "maximum", t.maximum), ap = (e) => (t, n) => {
	np(t, n.format);
	let [r, i] = e[n.format];
	mf(t, "minimum", r), hf(t, "maximum", i);
}, op = {
	greater_than: (e, t) => mf(e, t.inclusive ? "minimum" : "exclusiveMinimum", t.value),
	less_than: (e, t) => hf(e, t.inclusive ? "maximum" : "exclusiveMaximum", t.value),
	multiple_of: (e, t) => _f(e, t.value),
	number_format: ap(re),
	bigint_format: ap(e),
	min_length: rp,
	max_length: ip,
	length_equals: (e, t) => gf(e, t.length),
	min_size: rp,
	max_size: ip,
	size_equals: (e, t) => gf(e, t.size),
	string_format: (e, t) => {
		np(e, t.format), t.pattern && ep(e, t.pattern), (t.format === "base64" || t.format === "base64url") && (e.contentEncoding = t.format), (t.local || t.precision === -1) && (e.laxFormat = !0);
	},
	mime_type: (e, t) => tp(e, t.mime)
};
function k(e) {
	let t = {}, n = e._zod.def, r = e._zod.traits.has("$ZodCheck") ? [e, ...n.checks ?? []] : n.checks ?? [];
	for (let e of r) op[e._zod.def.check]?.(t, e._zod.def);
	let i = e._zod.bag;
	i.minimum !== void 0 && mf(t, "minimum", i.minimum), i.exclusiveMinimum !== void 0 && mf(t, "exclusiveMinimum", i.exclusiveMinimum), i.maximum !== void 0 && hf(t, "maximum", i.maximum), i.exclusiveMaximum !== void 0 && hf(t, "exclusiveMaximum", i.exclusiveMaximum), i.multipleOf !== void 0 && _f(t, i.multipleOf), i.format !== void 0 && (t.format ??= i.format, i.format.includes("int") && (t.isInt = !0)), i.mime && tp(t, i.mime);
	for (let e of i.patterns ?? []) ep(t, e);
	return t;
}
var sp = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
}, cp = /* @__PURE__ */ new Map([[us, _r], [fs, ei]]), lp = (e) => cp.get(e) ?? e, up = (e, t, n, r) => {
	n.type = "string";
	let { minimum: i, maximum: a, format: o, patterns: s, contentEncoding: c, laxFormat: l } = k(e);
	if (typeof i == "number" && (n.minLength = i), typeof a == "number" && (n.maxLength = a), o && (n.format = sp[o] ?? o, n.format === "" && delete n.format, o === "time" || l) && delete n.format, c && (n.contentEncoding = c), s && s.size > 0) {
		let e = [...s].map(lp);
		e.length === 1 ? n.pattern = e[0].source : e.length > 1 && (n.allOf = [...e.map((e) => ({
			...t.target === "draft-07" || t.target === "draft-04" || t.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: e.source
		}))]);
	}
}, dp = (e, t, n, r) => {
	let { minimum: i, maximum: a, multipleOf: o, exclusiveMaximum: s, exclusiveMinimum: c, isInt: l } = k(e);
	n.type = l ? "integer" : "number";
	let u = typeof c == "number" && c >= (i ?? -1e400), d = typeof s == "number" && s <= (a ?? 1e400), f = t.target === "draft-04" || t.target === "openapi-3.0";
	if (u ? f ? (n.minimum = c, n.exclusiveMinimum = !0) : n.exclusiveMinimum = c : typeof i == "number" && (n.minimum = i), d ? f ? (n.maximum = s, n.exclusiveMaximum = !0) : n.exclusiveMaximum = s : typeof a == "number" && (n.maximum = a), o) {
		let i = /* @__PURE__ */ new Set();
		for (let a of o) Number.isFinite(a) && a !== 0 ? i.add(Math.abs(a)) : tf(e, t, n, r, `A multipleOf divisor of ${a} cannot be represented in JSON Schema`);
		let [a, ...s] = i;
		a !== void 0 && (n.multipleOf = a), s.length && (n.allOf = [...n.allOf ?? [], ...s.map((e) => ({ multipleOf: e }))]);
	}
}, fp = (e, t, n, r) => {
	n.type = "boolean";
}, pp = (e, t, n, r) => {
	n.not = {};
}, mp = (e, t, n, r) => {
	let i = ie(e._zod.def.entries);
	i.length === 0 ? n.not = {} : (i.every((e) => typeof e == "number") && (n.type = "number"), i.every((e) => typeof e == "string") && (n.type = "string"), n.enum = i);
}, hp = (e, t, n, r) => {
	let i = e._zod.def;
	if (i.values.length === 0) {
		n.not = {};
		return;
	}
	let a = [];
	for (let o of i.values) if (o === void 0) {
		if (tf(e, t, n, r, "Literal `undefined` cannot be represented in JSON Schema")) return;
	} else if (typeof o == "bigint") {
		if (tf(e, t, n, r, "BigInt literals cannot be represented in JSON Schema")) return;
		a.push(Number(o));
	} else a.push(o);
	if (a.length !== 0) {
		if (a.length === 1) {
			let e = a[0];
			n.type = e === null ? "null" : typeof e, t.target === "draft-04" || t.target === "openapi-3.0" ? n.enum = [e] : n.const = e;
		} else a.every((e) => typeof e == "number") && (n.type = "number"), a.every((e) => typeof e == "string") && (n.type = "string"), a.every((e) => typeof e == "boolean") && (n.type = "boolean"), a.every((e) => e === null) && (n.type = "null"), n.enum = a;
	}
}, gp = (e, t, n, r) => {
	tf(e, t, n, r, "Custom types cannot be represented in JSON Schema");
}, _p = (e, t, n, r) => {
	tf(e, t, n, r, "Transforms cannot be represented in JSON Schema");
}, em = (e, t, n, r) => {
	let i = n, a = e._zod.def, { minimum: o, maximum: s } = k(e);
	typeof o == "number" && (i.minItems = o), typeof s == "number" && (i.maxItems = s), i.type = "array", i.items = D(a.element, t, {
		...r,
		path: [...r.path, "items"]
	});
};
function tm(e) {
	let t = e._zod.def;
	return t.type === "pipe" && t.in._zod.traits.has("$ZodTransform") ? tm(t.out) : t.type === "catch" ? tm(t.innerType) : e._zod.optin;
}
var nm = (e, t, n, r) => {
	let i = e._zod.def, a = i.shape;
	if (Object.getOwnPropertySymbols(a).length && tf(e, t, n, r, "Symbol keys cannot be represented in JSON Schema")) return;
	n.type = "object", n.properties = {};
	for (let e in a) o(n.properties, e, D(a[e], t, {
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
		(t.io === "input" ? tm(n) === void 0 : n._zod.optout === void 0) && s.push(e);
	}
	s.length > 0 && (n.required = s), i.catchall?._zod.def.type === "never" ? n.additionalProperties = !1 : i.catchall ? i.catchall && (n.additionalProperties = D(i.catchall, t, {
		...r,
		path: [...r.path, "additionalProperties"]
	})) : t.io === "output" && (n.additionalProperties = !1);
}, rm = (e, t, n, r) => {
	let i = e._zod.def, a = i.inclusive === !1, o = i.options.map((e, n) => D(e, t, {
		...r,
		path: [
			...r.path,
			a ? "oneOf" : "anyOf",
			n
		]
	}));
	a ? n.oneOf = o : n.anyOf = o;
}, im = (e, t, n, r) => {
	let i = e._zod.def, a = D(i.left, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			0
		]
	}), o = D(i.right, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			1
		]
	}), s = (e) => "allOf" in e && Object.keys(e).length === 1, c = [...s(a) ? a.allOf : [a], ...s(o) ? o.allOf : [o]];
	n.allOf = c, t.intersections.push(c);
}, am = (e, t, n, r) => {
	let i = e._zod.def;
	n.type = "array";
	let a = t.target === "draft-2020-12" ? "prefixItems" : "items", o = t.target === "draft-2020-12" || t.target === "openapi-3.0" ? "items" : "additionalItems", s = i.items.map((e, n) => D(e, t, {
		...r,
		path: [
			...r.path,
			a,
			n
		]
	})), c = i.rest ? D(i.rest, t, {
		...r,
		path: [
			...r.path,
			o,
			...t.target === "openapi-3.0" ? [i.items.length] : []
		]
	}) : null, l = i.items.length;
	for (; l > 0;) {
		let e = i.items[l - 1];
		if (!(t.io === "input" ? tm(e) !== void 0 : e._zod.optout === "optional")) break;
		l--;
	}
	let u = i.items.length, d = !i.rest;
	t.target === "draft-2020-12" ? (n.prefixItems = s, d ? n.items = !1 : c && (n.items = c)) : t.target === "openapi-3.0" ? (n.items = { anyOf: s }, c && n.items.anyOf.push(c)) : (n.items = s, d ? n.additionalItems = !1 : c && (n.additionalItems = c)), l > 0 && (n.minItems = l), d && (n.maxItems = u);
	let { minimum: f, maximum: p } = k(e);
	typeof f == "number" && (n.minItems = f), typeof p == "number" && (n.maxItems = p);
};
function om(e, t, n) {
	if (t.$ref) {
		if (n.has(t)) return t;
		n.add(t);
		let r = e.get(t)?.def;
		if (!r) return t;
		let i = om(e, r, n);
		return i === r ? t : i;
	}
	for (let r of ["anyOf", "oneOf"]) {
		let i = t[r];
		if (!Array.isArray(i)) continue;
		let a = i.map((t) => om(e, t, n));
		a.some((e, t) => e !== i[t]) && (t = {
			...t,
			[r]: a
		});
	}
	let r = Array.isArray(t.type) ? t.type : [t.type], i = !r.includes("string") && r.some((e) => e === "number" || e === "integer"), a = t.enum ?? (t.const === void 0 ? void 0 : [t.const]);
	if (!i && !a?.some((e) => typeof e == "number")) return t;
	let { minimum: o, maximum: s, exclusiveMinimum: c, exclusiveMaximum: l, multipleOf: u, format: d, id: f, ...p } = t;
	return p.enum ? p.enum = p.enum.map((e) => typeof e == "number" ? String(e) : e) : typeof p.const == "number" && (p.const = String(p.const)), i && (p.type = "string", a || (p.pattern = (r.includes("number") ? ci : si).source)), p;
}
var sm = /* @__PURE__ */ new WeakMap(), cm = (e, t, n, r) => {
	let i = e._zod.def;
	n.type = "object";
	let a = i.keyType, s = k(a).patterns;
	if (i.mode === "loose" && s && s.size > 0) {
		let e = D(i.valueType, t, {
			...r,
			path: [
				...r.path,
				"patternProperties",
				"*"
			]
		});
		n.patternProperties = {};
		for (let t of s) o(n.patternProperties, lp(t).source, e);
	} else {
		if (t.target === "draft-07" || t.target === "draft-2020-12") {
			n.propertyNames = D(i.keyType, t, {
				...r,
				path: [...r.path, "propertyNames"]
			});
			let a = sm.get(t);
			a || (a = [], sm.set(t, a), t.deferred.push(() => function(e) {
				let t = /* @__PURE__ */ new Map();
				for (let n of e.seen.values()) n.def && !t.has(n.schema) && t.set(n.schema, n);
				let n = /* @__PURE__ */ new Map();
				for (let r of sm.get(e) ?? []) {
					let i = e.seen.get(r), a = (i?.def ?? i?.schema)?.propertyNames;
					if (!a || a === !0 || n.has(a)) continue;
					let o = om(t, a, /* @__PURE__ */ new Set());
					o !== a && n.set(a, o);
				}
				if (n.size) for (let t of e.seen.values()) for (let e of [t.schema, t.def]) {
					let t = e && n.get(e.propertyNames);
					t && (e.propertyNames = t);
				}
			}(t))), a.push(e);
		}
		n.additionalProperties = D(i.valueType, t, {
			...r,
			path: [...r.path, "additionalProperties"]
		});
	}
	let c = a._zod.values, l = t.io === "input" && tm(i.valueType) !== void 0;
	if (c && !i.partial && !l) {
		let e = [...c].filter((e) => typeof e == "string" || typeof e == "number");
		e.length > 0 && (n.required = e.map(String));
	}
}, lm = (e, t, n, r) => {
	let i = e._zod.def, a = D(i.innerType, t, r), o = t.seen.get(e);
	t.target === "openapi-3.0" ? (o.ref = i.innerType, n.nullable = !0) : n.anyOf = [a, { type: "null" }];
}, um = (e, t, n, r) => {
	let i = e._zod.def;
	D(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, dm = Symbol();
function fm(e, t, n, r, i) {
	let a = !1, o = JSON.stringify(e, (e, t) => typeof t == "bigint" ? (a = !0, null) : t);
	return a ? (tf(t, n, r, i, "BigInt defaults cannot be represented in JSON Schema"), dm) : JSON.parse(o);
}
var pm = (e, t, n, r) => {
	let i = e._zod.def;
	D(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o = fm(i.defaultValue, e, t, n, r);
	o !== dm && (n.default = o);
}, mm = (e, t, n, r) => {
	let i = e._zod.def;
	D(i.innerType, t, r);
	let a = t.seen.get(e);
	if (a.ref = i.innerType, t.io !== "input") return;
	let o = fm(i.defaultValue, e, t, n, r);
	o !== dm && (n._prefault = o);
}, hm = (e, t, n, r) => {
	let i = e._zod.def;
	D(i.innerType, t, r);
	let a = t.seen.get(e), o;
	a.ref = i.innerType;
	try {
		o = i.catchValue(void 0);
	} catch {
		tf(e, t, n, r, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	n.default = o;
}, gm = (e, t, n, r) => {
	let i = e._zod.def, a = i.in._zod.traits.has("$ZodTransform"), o = t.io === "input" ? a ? i.out : i.in : i.out;
	D(o, t, r);
	let s = t.seen.get(e);
	s.ref = o;
}, _m = (e, t, n, r) => {
	let i = e._zod.def;
	D(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType, n.readOnly = !0;
}, eh = (e, t, n, r) => {
	let i = e._zod.def;
	D(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, 
// node_modules/zod/v4/classic/errors.js
th = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function nh(e, t, n) {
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
var A = /*@__PURE__*/ r("ZodError", (e, t) => {
	tn.init(e, t), e.name = "ZodError";
	let n = Object.getPrototypeOf(e);
	th.has(n) || (th.add(n), nh(n, "format", (e) => (t) => an(e, t)), nh(n, "flatten", (e) => (t) => rn(e, t)), nh(n, "addIssue", (e) => (t) => {
		e.issues.push(t), e.message = JSON.stringify(e.issues, lt, 2);
	}), nh(n, "addIssues", (e) => (t) => {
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
rh = /* @__PURE__ */ sn(A), ih = /* @__PURE__ */ cn(A), ah = /* @__PURE__ */ ln(A), oh = /* @__PURE__ */ dn(A), sh = /* @__PURE__ */ gn(A), ch = /* @__PURE__ */ _n(A), lh = /* @__PURE__ */ er(A), uh = /* @__PURE__ */ tr(A), dh = /* @__PURE__ */ ((e) => (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return ln(e)(t, n, i);
})(A), fh = /* @__PURE__ */ ((e) => (t, n, r) => ln(e)(t, n, r))(A), ph = /* @__PURE__ */ ((e) => async (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return dn(e)(t, n, i);
})(A), mh = /* @__PURE__ */ ((e) => async (t, n, r) => dn(e)(t, n, r))(A);
function hh() {
	C.memoizer || ht({ memoizer: nd });
}
var j = /*@__PURE__*/ r("ZodType", (e, t) => (C.localeError || ht({ localeError: rd() }), T.init(e, t), e.def = t, e.type = t.type, e), {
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
		return y(this, e, t);
	},
	brand() {
		return this;
	},
	register(e, t) {
		return e.add(this, t), this;
	},
	refine(e, t) {
		return this.check(r0(e, t));
	},
	superRefine(e, t) {
		return this.check(/* @__PURE__ */ function(e, t) {
			let n = /* @__PURE__ */ function(e, t) {
				let n = new w({
					check: "custom",
					...b(t)
				});
				return n._zod.check = e, n;
			}((t) => (t.addIssue = (e) => {
				typeof e == "string" ? t.issues.push(et(e, t.value, n._zod.def)) : (e.fatal && (e.continue = !1), e.code ??= "custom", "input" in e || (e.input = t.value), e.inst ??= n, e.continue ??= !n._zod.def.abort, t.issues.push(et(e)));
			}, e(t.value, t)), t);
			return n;
		}(e, t));
	},
	overwrite(e) {
		return this.check(/* @__PURE__ */ gd(e));
	},
	optional() {
		return c1(this);
	},
	exactOptional() {
		return function(e) {
			return new l1({
				type: "optional",
				innerType: e
			});
		}(this);
	},
	nullable() {
		return d1(this);
	},
	nullish() {
		return c1(d1(this));
	},
	nonoptional(e) {
		return function(e, t) {
			return new m1({
				type: "nonoptional",
				innerType: e,
				...b(t)
			});
		}(this, e);
	},
	array() {
		return I(this);
	},
	or(e) {
		return h_([this, e]);
	},
	and(e) {
		return function(e, t) {
			return new g_({
				type: "intersection",
				left: e,
				right: t
			});
		}(this, e);
	},
	transform(e) {
		return _1(this, o1(e));
	},
	default(e) {
		return function(e, t) {
			return new f1({
				type: "default",
				innerType: e,
				get defaultValue() {
					return typeof t == "function" ? t() : _(t);
				}
			});
		}(this, e);
	},
	prefault(e) {
		return function(e, t) {
			return new p1({
				type: "prefault",
				innerType: e,
				get defaultValue() {
					return typeof t == "function" ? t() : _(t);
				}
			});
		}(this, e);
	},
	catch(e) {
		return function(e, t) {
			return new h1({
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
		return _1(this, e);
	},
	readonly() {
		return function(e) {
			return new t0({
				type: "readonly",
				innerType: e
			});
		}(this);
	},
	describe(e) {
		let t = this.clone();
		return od.add(t, { description: e }), t;
	},
	meta(...e) {
		if (e.length === 0) return od.get(this);
		let t = this.clone();
		return od.add(t, e[0]), t;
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
			...ha(this),
			jsonSchema: {
				input: pf(this, "input"),
				output: pf(this, "output")
			}
		});
	},
	set "~standard"(e) {
		tt(this, "~standard", e);
	},
	parse: function e(t, n) {
		return rh(this, t, n, { callee: e });
	},
	parseAsync: async function e(t, n) {
		return await ih(this, t, n, { callee: e });
	},
	safeParse(e, t) {
		return ah(this, e, t);
	},
	async safeParseAsync(e, t) {
		return oh(this, e, t);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(e) {
		tt(this, "spa", e);
	},
	validate(e, t) {
		return mn(this, e, t);
	},
	validateAsync(e, t) {
		return hn(this, e, t);
	},
	encode: function e(t, n) {
		return sh(this, t, n, { callee: e });
	},
	decode: function e(t, n) {
		return ch(this, t, n, { callee: e });
	},
	encodeAsync: async function e(t, n) {
		return await lh(this, t, n, { callee: e });
	},
	decodeAsync: async function e(t, n) {
		return await uh(this, t, n, { callee: e });
	},
	safeEncode(e, t) {
		return dh(this, e, t);
	},
	safeDecode(e, t) {
		return fh(this, e, t);
	},
	async safeEncodeAsync(e, t) {
		return ph(this, e, t);
	},
	async safeDecodeAsync(e, t) {
		return mh(this, e, t);
	},
	toJSONSchema(e) {
		return ff(this, {})(e);
	},
	get description() {
		return od.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
}), gh = /*@__PURE__*/ r("_ZodString", (e, t) => {
	ga.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => up(e, t, n, r);
}, /*@__PURE__*/ t({
	format: (e) => k(e).format ?? null,
	minLength: (e) => k(e).minimum ?? null,
	maxLength: (e) => k(e).maximum ?? null
}, {
	regex(...e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new ia({
				check: "string_format",
				format: "regex",
				...b(t),
				pattern: e
			});
		}(...e));
	},
	includes(...e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new sa({
				check: "string_format",
				format: "includes",
				...b(t),
				includes: e
			});
		}(...e));
	},
	startsWith(...e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new ca({
				check: "string_format",
				format: "starts_with",
				...b(t),
				prefix: e
			});
		}(...e));
	},
	endsWith(...e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new la({
				check: "string_format",
				format: "ends_with",
				...b(t),
				suffix: e
			});
		}(...e));
	},
	min(...e) {
		return this.check(/* @__PURE__ */ md(...e));
	},
	max(...e) {
		return this.check(/* @__PURE__ */ pd(...e));
	},
	length(...e) {
		return this.check(/* @__PURE__ */ hd(...e));
	},
	nonempty(...e) {
		return this.check(/* @__PURE__ */ md(1, ...e));
	},
	lowercase(e) {
		return this.check(/* @__PURE__ */ function(e) {
			return new aa({
				check: "string_format",
				format: "lowercase",
				...b(e)
			});
		}(e));
	},
	uppercase(e) {
		return this.check(/* @__PURE__ */ function(e) {
			return new oa({
				check: "string_format",
				format: "uppercase",
				...b(e)
			});
		}(e));
	},
	trim() {
		return this.check(/* @__PURE__ */ gd((e) => e.trim()));
	},
	normalize(...e) {
		return this.check(/* @__PURE__ */ function(e) {
			return /* @__PURE__ */ gd((t) => t.normalize(e));
		}(...e));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ gd((e) => e.toLowerCase()));
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ gd((e) => e.toUpperCase()));
	},
	slugify() {
		return this.check(/* @__PURE__ */ gd((e) => e.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "")));
	}
})), _h = /*@__PURE__*/ r("ZodString", (e, t) => {
	ga.init(e, t), gh.init(e, t);
}, {
	email(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "email",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(ig, e));
	},
	url(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "url",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(sg, e));
	},
	jwt(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "jwt",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(i_, e));
	},
	emoji(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "emoji",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(cg, e));
	},
	guid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "guid",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(ag, e));
	},
	uuid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(og, e));
	},
	uuidv4(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: !1,
				version: "v4",
				...b(t)
			});
		}(og, e));
	},
	uuidv6(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: !1,
				version: "v6",
				...b(t)
			});
		}(og, e));
	},
	uuidv7(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "uuid",
				check: "string_format",
				abort: !1,
				version: "v7",
				...b(t)
			});
		}(og, e));
	},
	nanoid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "nanoid",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(lg, e));
	},
	cuid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "cuid",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(ug, e));
	},
	cuid2(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "cuid2",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(dg, e));
	},
	ulid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "ulid",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(fg, e));
	},
	base64(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "base64",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(t_, e));
	},
	base64url(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "base64url",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(n_, e));
	},
	xid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "xid",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(pg, e));
	},
	ksuid(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "ksuid",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(mg, e));
	},
	ipv4(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "ipv4",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(hg, e));
	},
	ipv6(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "ipv6",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(gg, e));
	},
	cidrv4(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "cidrv4",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(_g, e));
	},
	cidrv6(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "cidrv6",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(e_, e));
	},
	e164(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "e164",
				check: "string_format",
				abort: !1,
				...b(t)
			});
		}(r_, e));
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
				...b(t)
			});
		}(eg, e));
	},
	date(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "date",
				check: "string_format",
				...b(t)
			});
		}(tg, e));
	},
	time(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "time",
				check: "string_format",
				precision: null,
				...b(t)
			});
		}(ng, e));
	},
	duration(e) {
		return this.check(/* @__PURE__ */ function(e, t) {
			return new e({
				type: "string",
				format: "duration",
				check: "string_format",
				...b(t)
			});
		}(rg, e));
	}
});
function M(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(sd({
			type: "string",
			...b(t)
		}));
	}(_h, e);
}
var N = /*@__PURE__*/ r("ZodStringFormat", (e, t) => {
	E.init(e, t), gh.init(e, t);
}), eg = /*@__PURE__*/ r("ZodISODateTime", (e, t) => {
	_o.init(e, t), N.init(e, t);
}), tg = /*@__PURE__*/ r("ZodISODate", (e, t) => {
	es.init(e, t), N.init(e, t);
}), ng = /*@__PURE__*/ r("ZodISOTime", (e, t) => {
	ts.init(e, t), N.init(e, t);
}), rg = /*@__PURE__*/ r("ZodISODuration", (e, t) => {
	ns.init(e, t), N.init(e, t);
}), ig = /*@__PURE__*/ r("ZodEmail", (e, t) => {
	to.init(e, t), N.init(e, t);
}), ag = /*@__PURE__*/ r("ZodGUID", (e, t) => {
	_a.init(e, t), N.init(e, t);
}), og = /*@__PURE__*/ r("ZodUUID", (e, t) => {
	eo.init(e, t), N.init(e, t);
}), sg = /*@__PURE__*/ r("ZodURL", (e, t) => {
	co.init(e, t), N.init(e, t);
}), cg = /*@__PURE__*/ r("ZodEmoji", (e, t) => {
	lo.init(e, t), N.init(e, t);
}), lg = /*@__PURE__*/ r("ZodNanoID", (e, t) => {
	uo.init(e, t), N.init(e, t);
}), ug = /*@__PURE__*/ r("ZodCUID", (e, t) => {
	fo.init(e, t), N.init(e, t);
}), dg = /*@__PURE__*/ r("ZodCUID2", (e, t) => {
	po.init(e, t), N.init(e, t);
}), fg = /*@__PURE__*/ r("ZodULID", (e, t) => {
	mo.init(e, t), N.init(e, t);
}), pg = /*@__PURE__*/ r("ZodXID", (e, t) => {
	ho.init(e, t), N.init(e, t);
}), mg = /*@__PURE__*/ r("ZodKSUID", (e, t) => {
	go.init(e, t), N.init(e, t);
}), hg = /*@__PURE__*/ r("ZodIPv4", (e, t) => {
	rs.init(e, t), N.init(e, t);
}), gg = /*@__PURE__*/ r("ZodIPv6", (e, t) => {
	os.init(e, t), N.init(e, t);
}), _g = /*@__PURE__*/ r("ZodCIDRv4", (e, t) => {
	ss.init(e, t), N.init(e, t);
}), e_ = /*@__PURE__*/ r("ZodCIDRv6", (e, t) => {
	cs.init(e, t), N.init(e, t);
}), t_ = /*@__PURE__*/ r("ZodBase64", (e, t) => {
	ds.init(e, t), N.init(e, t);
}), n_ = /*@__PURE__*/ r("ZodBase64URL", (e, t) => {
	ps.init(e, t), N.init(e, t);
}), r_ = /*@__PURE__*/ r("ZodE164", (e, t) => {
	ms.init(e, t), N.init(e, t);
}), i_ = /*@__PURE__*/ r("ZodJWT", (e, t) => {
	gs.init(e, t), N.init(e, t);
}), a_ = /*@__PURE__*/ r("ZodNumber", (e, t) => {
	_s.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => dp(e, t, n, r), e.isFinite = !0;
}, /*@__PURE__*/ t({
	minValue: (e) => {
		let { minimum: t, exclusiveMinimum: n } = k(e);
		return Math.max(t ?? -1e400, n ?? -1e400);
	},
	maxValue: (e) => {
		let { maximum: t, exclusiveMaximum: n } = k(e);
		return Math.min(t ?? 1e400, n ?? 1e400);
	},
	isInt: (e) => {
		let { isInt: t, multipleOf: n } = k(e);
		return !!t || !!n?.some(Number.isSafeInteger);
	},
	format: (e) => k(e).format ?? null
}, {
	gt(e, t) {
		return this.check(/* @__PURE__ */ ud(e, t));
	},
	gte(e, t) {
		return this.check(/* @__PURE__ */ dd(e, t));
	},
	min(e, t) {
		return this.check(/* @__PURE__ */ dd(e, t));
	},
	lt(e, t) {
		return this.check(/* @__PURE__ */ cd(e, t));
	},
	lte(e, t) {
		return this.check(/* @__PURE__ */ ld(e, t));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ ld(e, t));
	},
	int(e) {
		return this.check(s_(e));
	},
	safe(e) {
		return this.check(s_(e));
	},
	positive(e) {
		return this.check(/* @__PURE__ */ ud(0, e));
	},
	nonnegative(e) {
		return this.check(/* @__PURE__ */ dd(0, e));
	},
	negative(e) {
		return this.check(/* @__PURE__ */ cd(0, e));
	},
	nonpositive(e) {
		return this.check(/* @__PURE__ */ ld(0, e));
	},
	multipleOf(e, t) {
		return this.check(/* @__PURE__ */ fd(e, t));
	},
	step(e, t) {
		return this.check(/* @__PURE__ */ fd(e, t));
	},
	finite() {
		return this;
	}
}));
function P(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(sd({
			type: "number",
			checks: [],
			...b(t)
		}));
	}(a_, e);
}
var o_ = /*@__PURE__*/ r("ZodNumberFormat", (e, t) => {
	ec.init(e, t), a_.init(e, t);
});
function s_(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e({
			type: "number",
			check: "number_format",
			abort: !1,
			format: "safeint",
			...b(t)
		});
	}(o_, e);
}
var c_ = /*@__PURE__*/ r("ZodBoolean", (e, t) => {
	tc.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => fp(e, t, n, r);
});
function F(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e({
			type: "boolean",
			...b(t)
		});
	}(c_, e);
}
var l_ = /*@__PURE__*/ r("ZodUnknown", (e, t) => {
	nc.init(e, t), j.init(e, t), e._zod.processJSONSchema = (e, t, n) => void 0;
});
function u_() {
	return /* @__PURE__ */ function(e) {
		return new e({ type: "unknown" });
	}(l_);
}
var d_ = /*@__PURE__*/ r("ZodNever", (e, t) => {
	rc.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => pp(e, t, n, r);
}), f_ = /*@__PURE__*/ r("ZodArray", (e, t) => {
	hh(), oc.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => em(e, t, n, r), e.element = t.element;
}, {
	min(e, t) {
		return this.check(/* @__PURE__ */ md(e, t));
	},
	nonempty(e) {
		return this.check(/* @__PURE__ */ md(1, e));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ pd(e, t));
	},
	length(e, t) {
		return this.check(/* @__PURE__ */ hd(e, t));
	},
	unwrap() {
		return this.element;
	}
});
function I(e, t) {
	return /* @__PURE__ */ function(e, t, n) {
		return new e({
			type: "array",
			element: t,
			...b(n)
		});
	}(f_, e, t);
}
var p_ = /*@__PURE__*/ r("ZodObject", (e, t) => {
	hh(), fc.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => nm(e, t, n, r), function(e, t, n, r) {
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
		return R(Object.keys(this._zod.def.shape));
	},
	catchall(e) {
		return this.clone(f(this._zod.def, { catchall: e }));
	},
	passthrough() {
		return this.clone(f(this._zod.def, { catchall: u_() }));
	},
	loose() {
		return this.clone(f(this._zod.def, { catchall: u_() }));
	},
	strict() {
		return this.clone(f(this._zod.def, { catchall: function(e) {
			return /* @__PURE__ */ function(e, t) {
				return new e({
					type: "never",
					...b(t)
				});
			}(d_, e);
		}() }));
	},
	strip() {
		return this.clone(f(this._zod.def, { catchall: void 0 }));
	},
	extend(e) {
		return function(e, t) {
			if (!g(t)) throw Error("Invalid input to extend: expected a plain object");
			let n = e._zod.def.checks;
			if (n && n.length > 0) {
				let n = c(e);
				for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
			}
			return y(e, f(e._zod.def, { shape: oe(e, t) }));
		}(this, e);
	},
	safeExtend(e) {
		return function(e, t) {
			if (!g(t)) throw Error("Invalid input to safeExtend: expected a plain object");
			return y(e, f(e._zod.def, { shape: oe(e, t) }));
		}(this, e);
	},
	merge(e) {
		return function(e, t) {
			if (!t?._zod?.def) throw Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
			if (e._zod.def.checks?.length) throw Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
			let n = {};
			return d(n, e, Reflect.ownKeys(c(e))), d(n, t, Reflect.ownKeys(c(t))), y(e, f(e._zod.def, {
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
			return d(i, e, ae(e, t)), y(e, f(n, {
				shape: i,
				checks: []
			}));
		}(this, e);
	},
	omit(e) {
		return function(e, t) {
			let n = e._zod.def, r = n.checks;
			if (r && r.length > 0) throw Error(".omit() cannot be used on object schemas containing refinements");
			let i = new Set(ae(e, t)), a = {};
			return d(a, e, Reflect.ownKeys(c(e)).filter((e) => !i.has(e))), y(e, f(n, {
				shape: a,
				checks: []
			}));
		}(this, e);
	},
	partial(...e) {
		return se(s1, this, e[0]);
	},
	exactPartial(...e) {
		return se(l1, this, e[0], "exactPartial");
	},
	required(...e) {
		return function(e, t, n) {
			let r = n ? new Set(ae(t, n)) : void 0, i = {};
			return d(i, t, Reflect.ownKeys(c(t)), (t, n) => r && !r.has(n) ? t : new e({
				type: "nonoptional",
				innerType: t
			})), y(t, f(t._zod.def, { shape: i }));
		}(m1, this, e[0]);
	}
});
function L(e, t) {
	return new p_({
		type: "object",
		shape: e ?? {},
		...b(t)
	});
}
var m_ = /*@__PURE__*/ r("ZodUnion", (e, t) => {
	mc.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => rm(e, t, n, r), e.options = t.options;
});
function h_(e, t) {
	return new m_({
		type: "union",
		options: e,
		...b(t)
	});
}
var g_ = /*@__PURE__*/ r("ZodIntersection", (e, t) => {
	hc.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => im(e, t, n, r);
}), __ = /*@__PURE__*/ r("ZodTuple", (e, t) => {
	hh(), el.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => am(e, t, n, r);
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
			items: e.items.map((e) => new s1({
				type: "optional",
				innerType: e
			}))
		});
	}
});
function e1(e, t, n) {
	let r = t instanceof T;
	return new __({
		type: "tuple",
		items: e,
		rest: r ? t : null,
		...b(r ? n : t)
	});
}
var t1 = /*@__PURE__*/ r("ZodRecord", (e, t) => {
	hh(), il.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => cm(e, t, n, r), e.keyType = t.keyType, e.valueType = t.valueType;
});
function n1(e, t, n) {
	return !t || !t._zod ? new t1({
		type: "record",
		keyType: M(),
		valueType: e,
		...b(t)
	}) : new t1({
		type: "record",
		keyType: e,
		valueType: t,
		...b(n)
	});
}
var r1 = /*@__PURE__*/ r("ZodEnum", (e, t) => {
	al.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => mp(e, t, n, r), e.enum = t.entries, e.options = [...e._zod.values];
	let n = new Set(Object.keys(t.entries));
	e.extract = (e, r) => {
		let i = {};
		for (let r of e) if (n.has(r)) i[r] = t.entries[r];
		else throw Error(`Key ${r} not found in enum`);
		return new r1({
			...t,
			checks: [],
			...b(r),
			entries: i
		});
	}, e.exclude = (e, r) => {
		let i = { ...t.entries };
		for (let t of e) if (n.has(t)) delete i[t];
		else throw Error(`Key ${t} not found in enum`);
		return new r1({
			...t,
			checks: [],
			...b(r),
			entries: i
		});
	};
});
function R(e, t) {
	return new r1({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...b(t)
	});
}
var i1 = /*@__PURE__*/ r("ZodLiteral", (e, t) => {
	ol.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => hp(e, t, n, r), e.values = new Set(t.values), Object.defineProperty(e, "value", { get() {
		if (t.values.length > 1) throw Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return t.values[0];
	} });
});
function z(e, t) {
	return new i1({
		type: "literal",
		values: Array.isArray(e) ? e : [e],
		...b(t)
	});
}
var a1 = /*@__PURE__*/ r("ZodTransform", (e, t) => {
	hh(), sl.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => _p(e, t, n, r), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new mt(e.constructor.name);
		n.addIssue = (r) => {
			typeof r == "string" ? n.issues.push(et(r, n.value, t)) : (r.fatal && (r.continue = !1), r.code ??= "custom", "input" in r || (r.input = n.value), r.inst ??= e, n.issues.push(et(r)));
		};
		let i = t.transform(n.value, n);
		return i instanceof Promise ? i.then((e) => (n.value = e, n)) : (n.value = i, n);
	};
});
function o1(e) {
	return new a1({
		type: "transform",
		transform: e
	});
}
var s1 = /*@__PURE__*/ r("ZodOptional", (e, t) => {
	ll.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => eh(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function c1(e) {
	return new s1({
		type: "optional",
		innerType: e
	});
}
var l1 = /*@__PURE__*/ r("ZodExactOptional", (e, t) => {
	ul.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => eh(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
}), u1 = /*@__PURE__*/ r("ZodNullable", (e, t) => {
	dl.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => lm(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function d1(e) {
	return new u1({
		type: "nullable",
		innerType: e
	});
}
var f1 = /*@__PURE__*/ r("ZodDefault", (e, t) => {
	fl.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => pm(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeDefault = e.unwrap;
}), p1 = /*@__PURE__*/ r("ZodPrefault", (e, t) => {
	ml.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => mm(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
}), m1 = /*@__PURE__*/ r("ZodNonOptional", (e, t) => {
	hl.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => um(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
}), h1 = /*@__PURE__*/ r("ZodCatch", (e, t) => {
	eu.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => hm(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeCatch = e.unwrap;
}), g1 = /*@__PURE__*/ r("ZodPipe", (e, t) => {
	tu.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => gm(e, t, n, r), e.in = t.in, e.out = t.out;
});
function _1(e, t) {
	return new g1({
		type: "pipe",
		in: e,
		out: t
	});
}
var e0 = /*@__PURE__*/ r("ZodPreprocess", (e, t) => {
	g1.init(e, t), ru.init(e, t);
}), t0 = /*@__PURE__*/ r("ZodReadonly", (e, t) => {
	iu.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => _m(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
}), n0 = /*@__PURE__*/ r("ZodCustom", (e, t) => {
	ou.init(e, t), j.init(e, t), e._zod.processJSONSchema = (t, n, r) => gp(e, t, n, r);
});
function r0(e, t = {}) {
	return /* @__PURE__ */ function(e, t, n) {
		return new e({
			type: "custom",
			check: "custom",
			fn: t,
			...b(n)
		});
	}(n0, e, t);
}
function i0(e, t) {
	return new e0({
		type: "pipe",
		in: o1(e),
		out: t
	});
}
// src/estilos/tipos.ts
var B = (e, t, n, r = {}) => {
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
// src/estilos/pecas.ts
a0 = (e, t = .55, n = {}) => ({
	tipo: e,
	duracao: t,
	curva: "back.out",
	intensidade: 1,
	...n
}), V = (e, t, n = 0) => t[(e.i + n) % t.length], o0 = (e, t) => e.contraste(e.cor("papel"), t) >= e.contraste(e.cor("tinta"), t) ? "papel" : "tinta";
function s0(e, t, n, r, i, a = .3) {
	if (e.fatias) {
		let e = Math.min(n, (i - r) * .72), t = Math.min(i - r - e, e * .6);
		return {
			larg: e,
			abre: t,
			base: i - t / 2
		};
	}
	let o = .44 + .136 * (Math.min(e.camadas.length, t) - 1), s = Math.min(n, (i - r) * (1 - a) / o), c = i - r - s * o;
	return {
		larg: Math.round(s),
		abre: Math.round(Math.min(c, s * 1.3)),
		base: Math.round(i - Math.min(c, s * 1.3) / 2)
	};
}
function c0(e, t) {
	e.limpar("cam"), e.limpar("eti"), e.limpar("fio");
	let n = e.camadas, r = Math.min(n.length, e.fatias ? n.length : t.quantas);
	if (!r) return;
	let i = Array.from({ length: r }, (e, t) => n[r === 1 ? 0 : Math.round(t * (n.length - 1) / (r - 1))]), a = t.larg, o = e.duracao, s = t.em ?? .45, c = i.map((t) => t.nome ? e.dito(t.nome) : null), l = t.mov === "montar" || t.mov === "cair-em-camadas" ? t.mov === "montar" ? .55 : .55 + r * .13 : s + .75, u = Math.max(.28, (o - l - .55) / r), d = i.map((e, t) => c[t] ?? +(l + (r - 1 - t) * u).toFixed(2)), f = t.mov === "montar" ? t.fechaEm ?? Math.max(.5, o - 1.15) : null;
	i.forEach((n, i) => {
		let o = e.fatias ? t.base - a / 2 : t.base - a * .18 - i * a * .36 * .4, l = r > 1 ? t.abre * ((t.noChao ? 0 : .5) - i / (r - 1)) : 0, p = i - (r - 1) / 2, m = t.mov === "cair-em-camadas", h = m && t.etiqueta !== "sem-etiqueta", ee = t.mov === "girar", g = m ? {
			tipo: h ? "aberto" : "nenhum",
			dy: l
		} : ee && t.etiqueta !== "sem-etiqueta" ? {
			tipo: "girar-abrir",
			dx: 0,
			dy: l,
			inicio: s,
			duracao: 1.2,
			curva: "cubic.out"
		} : {
			tipo: {
				desmontar: "abrir",
				montar: "fechar",
				girar: "girar",
				"abrir-fechar": "abrir-fechar",
				parado: "nenhum"
			}[t.mov] ?? "abrir",
			dx: t.mov === "girar" ? i % 2 ? 420 : -420 : 0,
			dy: t.mov === "girar" ? l * 1.25 : l,
			rotacao: t.mov === "girar" ? 0 : p * (i % 2 ? .9 : -.9),
			inicio: f ?? s + (t.mov === "girar" ? 0 : Math.abs(p) * .03),
			duracao: t.mov === "girar" ? 1.5 : .75,
			curva: t.mov === "girar" ? "cubic.out" : "back.out"
		};
		e.item("cam", {
			tipo: "imagem",
			nome: n.nome || `Camada ${i + 1}`,
			arquivo: n.arquivo,
			recorte: n.recorte,
			x: t.cx,
			y: o,
			escala: +(a * n.largura / 940).toFixed(3),
			profundidade: +(.94 + i * .03).toFixed(2),
			pilha: e.fatias ? 0 : .6,
			sombra: i ? "solta" : t.sombra ?? "chao",
			som: i % 2 ? "nenhum" : "auto",
			inicio: t.entra === "cai" ? .15 : m ? +(.08 + i * .13).toFixed(2) : 0,
			entrada: t.entra === "pronto" ? { tipo: "nenhuma" } : t.entra === "cai" ? {
				tipo: "deslizar",
				direcao: "cima",
				duracao: .5,
				curva: "back.out",
				intensidade: 1
			} : m ? a0("deslizar", .5, { direcao: "cima" }) : t.mov === "montar" ? a0("crescer", .45) : {
				tipo: "subir-desfoque",
				duracao: .5,
				intensidade: .5
			},
			caminho: g,
			enfase: r > 1 ? {
				tipo: "flutuar",
				intensidade: .12 + .02 * i,
				velocidade: .8
			} : {},
			...t.foco && t.etiqueta !== "sem-etiqueta" ? { foco: {
				de: d[i],
				ate: +(d[i] + (c[i] === null ? u : .7)).toFixed(2)
			} } : {}
		});
		let _ = t.etiqueta === "sem-etiqueta" ? "" : t.etiqueta === "numero" ? n.numero || String(r - i) : t.etiqueta === "preco" ? n.preco || n.numero || n.nome : t.etiqueta === "beneficio" && n.beneficio || n.nome;
		if (!_) return;
		let te = e.ids("cam")[i], v = t.cx + t.lado * (a / 2 + 46), y = t.lado > 0 ? 1022 : 58, b = Math.max(180, Math.abs(y - v)), ne = e.cor(e.c.fundo), re = _.length <= 6 && /\d/.test(_), ie = f === null ? {} : {
			fim: +(f + .05).toFixed(2),
			saida: {
				tipo: "sumir",
				duracao: .2
			}
		};
		e.item("eti", {
			tipo: "texto",
			nome: `Etiqueta ${_}`,
			texto: _,
			x: (v + y) / 2,
			y: o,
			largura: b,
			alinhar: t.lado > 0 ? "esquerda" : "direita",
			tamanho: t.tamanhoDaEtiqueta ?? (re ? 92 : _.length > 15 ? 40 : 52),
			papel: re ? "titulo" : "texto",
			modo: "bloco",
			fundo: "nenhum",
			cor: o0(e, ne),
			prende: te,
			inicio: d[i],
			som: "nenhum",
			profundidade: 1,
			entrada: {
				tipo: "deslizar",
				direcao: t.lado > 0 ? "direita" : "esquerda",
				duracao: .35,
				intensidade: .12,
				curva: "expo.out"
			},
			...ie
		});
		let ae = t.cx + t.lado * a * .36, oe = v - t.lado * 14;
		e.item("fio", {
			tipo: "forma",
			nome: "Fio da etiqueta",
			forma: "linha",
			x: (ae + oe) / 2,
			y: o,
			largura: Math.abs(oe - ae),
			altura: 6,
			cor: e.contraste(e.cor("destaque"), ne) >= 1.8 ? "destaque" : o0(e, ne),
			prende: te,
			inicio: Math.max(0, +(d[i] - .12).toFixed(2)),
			som: "nenhum",
			profundidade: 1,
			entrada: {
				tipo: "crescer",
				duracao: .25,
				curva: "expo.out"
			},
			...ie
		});
	});
}
function l0(e, t) {
	e.limpar("ator");
	let n = e.atores, r = Math.min(4, t.quantos);
	if (!n.length) return;
	let i = t.xs ?? [
		[540],
		[330, 760],
		[
			540,
			205,
			875
		],
		[
			330,
			750,
			130,
			950
		]
	][r - 1];
	for (let a = 0; a < r; a++) {
		let o = n[a % n.length], s = a >= n.length, c = r > 2 && a > 0, l = t.altura * (r === 1 ? 1 : c ? .74 : r === 2 ? .86 : .95), u = (e.ditos && !s ? o.acao : t.acoes?.[(e.i + a) % t.acoes.length]) ?? o.acao, d = u === "andar" || u === "correr", f = u === "correr" ? .85 : 1.5;
		e.item("ator", {
			tipo: "imagem",
			nome: e.r.personagens.find((e) => e.id === o.id)?.nome || "Personagem",
			arquivo: e.r.personagens.find((e) => e.id === o.id).arquivo,
			personagem: o.id,
			pose: o.pose,
			x: i[a],
			y: t.chao - (c ? 46 : 0),
			apoio: "base",
			escala: +(l / 940).toFixed(3),
			espelhar: s ? a % 2 == 1 : r > 1 && a === 1 && !e.ditos,
			profundidade: c ? .8 : t.profundidade ?? 1,
			sombra: "chao",
			acao: u,
			exagero: t.exagero,
			traco: t.traco ?? 0,
			inicio: +(a * .12).toFixed(2),
			som: a ? "nenhum" : "auto",
			entrada: d ? { tipo: "nenhuma" } : a0(t.entra ?? "subir-desfoque", .6, { intensidade: .7 }),
			depois: o.depois ?? (d && !t.passeia ? {
				em: f,
				pose: o.pose,
				acao: "falar"
			} : { em: null }),
			...d && t.passeia ? { caminho: {
				tipo: "passar",
				dx: u === "correr" ? 520 : 230,
				curva: "linear"
			} } : d ? { caminho: {
				tipo: "fechar",
				dx: -900,
				inicio: 0,
				duracao: f,
				curva: "linear"
			} } : {}
		});
	}
}
function u0(e, t = {}) {
	return e.limpar("cen"), e.c.cenario ? (e.item("cen", {
		tipo: "imagem",
		nome: "Cenário",
		arquivo: e.c.cenario,
		cobrir: !0,
		x: 540,
		y: 960,
		profundidade: t.profundidade ?? .34,
		desfoque: t.desfoque ?? 0,
		sombra: "nenhuma",
		som: "nenhum",
		inicio: 0,
		entrada: { tipo: "nenhuma" }
	}), !0) : !1;
}
function d0(e, t, n) {
	e.limpar("cen");
	let r = e.sorte, i = (t, n, r) => {
		let i = (e) => [
			1,
			3,
			5
		].map((t) => parseInt(e.slice(t, t + 2), 16)), a = i(e.cor(t)), o = i(e.cor(n));
		return "#" + a.map((e, t) => Math.round(e + (o[t] - e) * r).toString(16).padStart(2, "0")).join("");
	}, a = (t, n, r, i, a, o, s, c = {}) => e.item("cen", {
		tipo: "forma",
		nome: "Cenário",
		forma: t,
		x: n,
		y: r,
		largura: i,
		altura: a,
		cor: o,
		profundidade: s,
		som: "nenhum",
		inicio: 0,
		entrada: { tipo: "nenhuma" },
		...c
	}), o = i("extra1", "papel", .45), s = i("extra1", "tinta", .12), c = e.i % 2 ? 1 : -1;
	if (t !== "escuro") {
		if (a("sol", 540 + c * 330, 760, 250, 250, "destaque", .25), [
			0,
			1,
			2
		].forEach((t) => a("nuvem", 150 + t * 380 + r(t) * 90, 720 + r(t + 4) * 260, 300 + r(t + 7) * 90, 130, i("papel", "papel", 0) === e.cor(e.c.fundo) ? "#ffffff" : i("papel", "extra1", .12), .3, { enfase: {
			tipo: "flutuar",
			intensidade: .6,
			velocidade: .5
		} })), t === "cidade" || t === "escola") for (let e = 0; e < 6; e++) {
			let t = 420 + r(e + 20) * 380;
			a("predio", 60 + e * 200, n - t / 2 + 20, 178, t, e % 2 ? o : i("extra2", "papel", .35), .45);
		}
		else a("morro", 220, n - 150, 1100, 440, o, .4), a("morro", 900, n - 120, 980, 360, i("extra1", "papel", .25), .5);
		(t === "casa" || t === "escola") && a("casa", 540 + c * 300, n - 190, 460, 470, t === "escola" ? "destaque" : i("extra2", "papel", .3), .65), t !== "cidade" && [
			[-1, 0],
			[1, 1],
			[-1, 2]
		].slice(0, t === "casa" ? 2 : 3).forEach(([e, t]) => a("arvore", 540 + e * c * (400 + t * 60), n - 210 + t * 12, 270 + r(t + 30) * 70, 470, t % 2 ? s : i("extra1", "tinta", .02), .72)), t === "fantasia" && [
			0,
			1,
			2,
			3
		].forEach((e) => a("estrela", 120 + e * 270, 640 + r(e + 40) * 340, 64, 64, e % 2 ? "destaque" : "extra2", .35, { enfase: {
			tipo: "pulsar",
			intensidade: 1.4
		} })), a("quadrado", 540, n + 380, 1700, 800, s, .9);
	}
}
function f0(e, t, n) {
	e.limpar("cen"), e.item("cen", {
		tipo: "forma",
		nome: "Chão",
		forma: "quadrado",
		x: 540,
		y: t + 400,
		largura: 1700,
		altura: 860,
		cor: n,
		profundidade: .8,
		som: "nenhum",
		inicio: 0,
		entrada: { tipo: "nenhuma" }
	});
}
function p0(e, t = {}) {
	let n = e.ids, r = e.c.itens.filter((e) => /^e-(pap|per)-/.test(e.id)).map((e) => e.id), i = n("ator");
	e.c.ordem = [
		...n("cen"),
		...n("fun"),
		"forma",
		...t.textoAtras ? ["texto", "etiqueta"] : [],
		...n("voa"),
		...n("mol"),
		...n("vel"),
		"imagem",
		...i.slice(1).reverse(),
		...i.slice(0, 1),
		...n("fio"),
		...n("cam"),
		...n("eti"),
		...r,
		...t.textoAtras ? [] : ["texto"],
		...n("efe")
	];
}
function m0(e, t) {
	let { c: n } = e, r = e.ids("ator").length > 0, i = e.ids("cam").length > 0;
	if (!(t === "cenario" ? e.ids("cen").length : t === "personagem" ? r || !e.atores.length : t === "produto" && (i || !e.camadas.length))) {
		if (t === "cenario" && (u0(e) || d0(e, "natureza", 1560), n.camera = {
			...n.camera,
			tipo: n.camera.tipo === "nenhuma" ? "aproximar" : n.camera.tipo,
			vida: .8,
			espalhar: 1.5
		}), t === "personagem" && !r && e.atores.length) {
			if (i) {
				for (let e of n.itens) /^e-(cam|eti|fio)-/.test(e.id) && (e.x = Math.min(1480, e.x + 0));
				{
					let t = e.ids("cam").length, n = e.opcoes;
					c0(e, {
						cx: 330,
						...s0(e, t || 8, 460, 830, 1680),
						mov: n.movimento && n.movimento !== "variado" ? n.movimento : "desmontar",
						etiqueta: "sem-etiqueta",
						lado: 1,
						quantas: t || 8,
						foco: !1
					});
				}
			} else n.imagem && Object.assign(n.imagem, {
				x: 330,
				escala: n.imagem.escala * .72
			});
			l0(e, {
				chao: 1660,
				altura: i || n.imagem ? 820 : 960,
				quantos: 1,
				exagero: 1,
				xs: [i || n.imagem ? 800 : 540],
				acoes: [
					"apontar",
					"comemorar",
					"falar"
				]
			});
		}
		if (t === "produto" && !i && e.camadas.length) {
			let t = n.itens.filter((e) => e.id.startsWith("e-ator"));
			t.slice(1).forEach((e) => {
				n.itens = n.itens.filter((t) => t !== e);
			}), t[0] && (t[0].x = 290, t[0].y = Math.min(1700, t[0].y), t[0].escala = Math.min(.8, t[0].escala)), n.imagem && !t.length && (n.partes.imagem.oculto = !0), c0(e, {
				cx: t.length ? 770 : 540,
				...s0(e, 8, t.length ? 440 : 560, 830, 1680),
				mov: "desmontar",
				etiqueta: "sem-etiqueta",
				lado: 1,
				quantas: 8,
				foco: !1,
				em: .7
			});
		}
		if (t === "quadro-a-quadro") {
			n.cadencia = "tres";
			for (let e of n.itens) e.id.startsWith("e-ator") && (e.traco = 1.2);
		}
		p0(e);
	}
}
// src/estilos/poster-editorial.ts
var h0 = [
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
], g0 = (e) => ({
	...h0[e.i % h0.length],
	...e.i >= h0.length ? {
		forma: V(e, [
			"raios",
			"arco",
			"quadrado",
			"circulo"
		]),
		ix: 620 - e.i % 3 * 80,
		rot: 2 - e.i % 4 * 2
	} : {}
}), _0 = (e) => {
	let t = g0(e).cor, n = e.c.fundo;
	return t === n || e.contraste(e.cor(t), e.cor(n)) < 1.6 ? [
		"destaque",
		"papel",
		"tinta"
	].find((t) => t !== n && e.contraste(e.cor(t), e.cor(n)) >= 1.6) ?? "tinta" : t;
}, ev = {
	id: "poster-editorial",
	nome: "Pôster editorial",
	como: "Um pôster por frase, com zoom lento e corte na voz",
	bom: "Marca pessoal, reflexão, moda",
	grupo: "Marcar",
	pronto: !0,
	clipe: !0,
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
		B("composicao", "Composição", "atras=Atrás da pessoa, em-cima=Em cima, embaixo=Embaixo, tela-cheia=Tela cheia"),
		B("zoom", "Zoom", "variado=Variado, aproximar=Aproximar, afastar=Afastar, alternar=Alternar, parado=Parado", { noEditor: !0 }),
		B("grao", "Grão", "leve=Leve, sem=Sem, forte=Forte"),
		B("cor-de-fundo", "Cor de fundo", "alternada=Alternada por pôster, uma=Uma só"),
		B("troca", "Troca", "variada=Variada, corte=Corte seco, piscada=Piscada, deslizar=Deslizar", { noEditor: !0 })
	],
	base: (e) => {
		let t = g0(e), { c: n } = e;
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
			let { c: n } = e, r = g0(e), i = n.imagem, a = e.letras, o = (t) => {
				n.forma = {
					tipo: e.ultima ? "raios" : r.forma,
					cor: _0(e),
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
			let n = t === "variado" ? V(e, [
				"aproximar",
				"deslocar",
				"afastar",
				"aproximar",
				"orbita"
			]) : t === "alternar" ? e.i % 2 ? "afastar" : "aproximar" : t;
			e.c.camera = {
				tipo: n === "parado" ? "nenhuma" : n,
				intensidade: 1.1,
				vida: n === "parado" ? 0 : .5,
				espalhar: 1
			};
		},
		grao: (e, t) => {
			e.acabamento({ grao: {
				sem: 0,
				leve: .4,
				forte: 1
			}[t] });
		},
		"cor-de-fundo": (e, t) => {
			e.c.fundo = t === "uma" ? "papel" : g0(e).fundo, e.c.forma.tipo !== "nenhuma" && (e.c.forma.cor = _0(e));
		},
		troca: (e, t) => {
			let n = t === "variada" ? V(e, [
				"corte",
				"corte",
				"piscada",
				"deslizar"
			]) : t;
			e.c.transicao = e.primeira ? {
				tipo: "corte",
				duracao: .4
			} : {
				tipo: n,
				duracao: n === "piscada" ? .25 : .45
			};
		}
	}
}, 
// src/estilos/tipografia-animada.ts
tv = [
	"destaque",
	"tinta",
	"papel",
	"tinta"
], nv = [
	"pontos",
	"linhas",
	"quadriculado",
	"raios"
], rv = [
	"crescer",
	"girar-queda",
	"deslizar",
	"impacto"
], iv = (e) => e.desenho === "texto-formas" || !e.c.imagem;
function av(e) {
	let { c: t } = e, n = e.opcoes.tamanho, r = !!t.imagem?.cobrir, i = !iv(e) && !r;
	t.texto.x = 60, t.texto.largura = 960, t.texto.tamanho = n === "discreto" ? .55 : 1, t.texto.alturaMax = n === "discreto" ? i ? 700 : 800 : n === "tela-cheia" ? i ? 860 : 1130 : i ? 520 : 700, t.texto.y = n === "tela-cheia" ? 330 : i ? 374 : n === "discreto" ? 700 : 560, t.imagem && !r && Object.assign(t.imagem, {
		x: 540,
		y: n === "tela-cheia" ? 1540 : 1440,
		escala: n === "tela-cheia" ? .62 : .8,
		rotacao: e.i % 2 ? 5 : -5
	});
}
function ov(e) {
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
var sv = {
	id: "tipografia-animada",
	nome: "Tipografia animada",
	como: "A palavra é o elemento principal",
	bom: "Frases, ganchos, anúncios, vagas, eventos",
	grupo: "Marcar",
	pronto: !0,
	clipe: !0,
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
		B("entrada", "Entrada", "variada=Variada, palavra=Palavra por palavra, letra=Letra por letra, bloco=Bloco, maquina=Máquina de escrever", { noEditor: !0 }),
		B("movimento", "Movimento", "variado=Variado, elastico=Elástico, suave=Suave, batida=Batida, corte=Corte seco", { noEditor: !0 }),
		B("tamanho", "Tamanho", "grande=Grande, discreto=Discreto, tela-cheia=Tela cheia"),
		B("destaque", "Destaque", "cor=Cor, tamanho=Tamanho, caixa=Caixa, sublinhado=Sublinhado"),
		B("fundo", "Fundo", "troca=Troca por frase, unica=Cor única, textura=Textura, foto=Foto", { pedeImagem: "foto" })
	],
	base: (e) => {
		let { c: t } = e;
		t.forma.tipo = "nenhuma", t.luz = 0, t.particulas = "nenhuma", t.ordem = [], t.partes.imagem.oculto = e.desenho === "texto-formas", e.acabamento({ grao: .25 });
	},
	regras: {
		entrada: (e, t) => {
			let n = t === "variada" ? V(e, [
				"palavra",
				"letra",
				"palavra",
				"bloco",
				"palavra",
				"maquina",
				"letra"
			]) : t;
			e.c.texto.modo = n, e.c.movimento.atraso = n === "letra" ? 110 : 90;
		},
		movimento: (e, t) => {
			let n = t === "variado" ? V(e, [
				"elastico",
				"batida",
				"elastico",
				"suave",
				"elastico"
			]) : t, r = e.c.movimento, i = e.c.texto, a = (t, n) => {
				e.c.transicao = e.primeira ? {
					tipo: "corte",
					duracao: .4
				} : {
					tipo: t,
					duracao: n
				};
			}, o = (t, r) => {
				e.c.camera = {
					tipo: t,
					intensidade: r,
					vida: n === "suave" ? .6 : 0,
					espalhar: 1
				};
			};
			r.direcao = "auto", n === "suave" ? (Object.assign(r, {
				entrada: "subir-desfoque",
				curva: "cubic.out",
				intensidade: .6,
				velocidade: .65
			}), Object.assign(i, {
				pulso: 0,
				balanco: .8
			}), a("zoom-desfoque", .5), o("aproximar", .7)) : n === "batida" ? (Object.assign(r, {
				entrada: "impacto",
				curva: "expo.out",
				intensidade: 1.3,
				velocidade: 1.6
			}), Object.assign(i, {
				pulso: 2.6,
				balanco: 0
			}), a("chicote", .3), o("tremor", .8)) : n === "corte" ? (Object.assign(r, {
				entrada: "nenhuma",
				curva: "linear",
				intensidade: 1,
				velocidade: 1
			}), Object.assign(i, {
				pulso: 0,
				balanco: 0
			}), a("corte", .4), o("nenhuma", 1)) : (Object.assign(r, {
				entrada: rv[e.i % 4],
				curva: "elastica",
				intensidade: 1,
				velocidade: .62
			}), Object.assign(i, {
				pulso: 1,
				balanco: 1
			}), a("varrer-cima", .4), o(V(e, [
				"aproximar",
				"deslocar",
				"afastar"
			]), .7));
		},
		fundo: (e, t) => {
			let { c: n } = e, r = t === "foto" && !iv(e);
			n.textura = t === "textura" ? nv[e.i % 4] : "nenhuma", n.fantasma = t === "troca" ? (e.c.texto.destaque.split(/\s+/).sort((e, t) => t.length - e.length)[0] ?? "").replace(/[.,!?:;]/g, "").slice(0, 14) : "", n.fundo = t === "troca" ? tv[e.i % 4] : t === "textura" ? e.i % 2 ? "papel" : "destaque" : "tinta", n.imagem && (n.imagem.cobrir = r, n.imagem.veu = r ? .85 : 0, r && Object.assign(n.imagem, {
				x: 540,
				y: 960,
				escala: 1,
				rotacao: 0
			}), n.ordem = r ? [
				"imagem",
				"forma",
				"texto"
			] : []), av(e), ov(e);
		},
		tamanho: (e) => {
			av(e), ov(e);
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
cv = [
	"girar-queda",
	"deslizar",
	"girar-queda",
	"crescer"
], lv = [
	"quadrado",
	"circulo",
	"arco",
	"circulo"
], uv = [
	"destaque",
	"extra1",
	"papel",
	"extra2"
], dv = (e, t) => {
	let n = ((e) => [
		"destaque",
		"papel",
		"tinta",
		...e.opcoes.visual === "pop" ? ["extra1", "extra2"] : []
	].filter((t) => t !== e.c.fundo && e.contraste(e.cor(t), e.cor(e.c.fundo)) >= 1.35))(e);
	return n[(t + e.i) % n.length] ?? "papel";
}, fv = (e, t) => e.imagens[t % Math.max(1, e.imagens.length)], pv = (e) => e.letras > 9 && e.c.texto.destaque.includes(" ") ? 1340 : 1230, mv = (e) => {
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
function hv(e, t) {
	let { c: n } = e, r = n.imagem, i = pv(e), a = e.sorte, o = (t) => e.item("org", {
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
		cor: dv(e, 0),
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
		tipo: lv[e.i % 4],
		cor: dv(e, 0),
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
		cor: dv(e, 0),
		rotacao: u * -14,
		entrada: c("deslizar")
	}), o({
		forma: "circulo",
		x: 540 + u * 330,
		y: i + 430,
		largura: 330,
		altura: 330,
		cor: dv(e, 1),
		entrada: c("crescer")
	}), s(fv(e, 1), {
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
	}), s(fv(e, 2), {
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
			cor: dv(e, r),
			rotacao: (a(r) - .5) * 5,
			entrada: c(r % 2 ? "deslizar" : "girar-queda"),
			inicio: .05 + r * .09,
			profundidade: .7
		}));
		let r = e.i % 4, d = 0;
		l(n[r][0], n[r][1], .44, u * 3), n.forEach(([t, n], i) => {
			i !== r && s(fv(e, i === (r + 2) % 4 ? 0 : ++d), {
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
			cor: dv(e, 0),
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
			n % 2 == 0 ? s(fv(e, 1 + n / 2), {
				...i,
				escala: .27,
				entrada: c("crescer")
			}) : o({
				...i,
				forma: n === 1 ? "estrela" : "circulo",
				largura: 170,
				altura: 170,
				cor: dv(e, n),
				entrada: c("crescer"),
				profundidade: 1
			});
		}
	}
}
function gv(e, t) {
	e.limpar("rab");
	let n = t === "sem" ? 0 : t === "poucos" ? 3 : 9, r = pv(e), { c: i } = e, a = e.cor(i.fundo), o = [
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
	})), mv(e);
}
var _v = {
	id: "colagem-grafica",
	nome: "Colagem gráfica",
	como: "Tipografia forte e peças que giram, orbitam e se sobrepõem",
	bom: "Moda, beleza, cultura, marcas com atitude",
	grupo: "Marcar",
	pronto: !0,
	clipe: !0,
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
		B("visual", "Visual", "pop=Colorido pop, escuro=Escuro com brilho, claro=Claro em papel"),
		B("composicao", "Composição", "orbita=Em órbita, central=Central, espalhada=Espalhada, grade=Em grade"),
		B("bordas", "Bordas", "tesoura=Tesoura, limpo=Corte limpo, rasgado=Papel rasgado"),
		B("rabiscos", "Rabiscos por cima", "poucos=Poucos, sem=Sem, muitos=Muitos"),
		B("sombra", "Sombra", "leve=Leve, sem=Sem, levantado=Papel levantado")
	],
	base: (e) => {
		let { c: t } = e;
		t.fantasma = "", t.texto.realce = "nenhum", e.acabamento({ grao: .4 }), t.movimento = {
			...t.movimento,
			entrada: cv[e.i % 4],
			curva: "back.out",
			intensidade: 1,
			velocidade: 1,
			atraso: 80,
			direcao: "auto"
		}, t.camera = {
			tipo: e.i % 2 ? "aproximar" : "deslocar",
			intensidade: .6,
			vida: .6,
			espalhar: 1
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
			n.fundo = t === "escuro" ? "tinta" : t === "claro" ? "papel" : uv[e.i % 4], n.luz = +(t === "escuro"), n.particulas = t === "escuro" ? "brilhos" : "nenhuma", n.textura = t === "pop" ? [
				"raios",
				"pontos",
				"linhas",
				"pontos"
			][e.i % 4] : t === "claro" ? e.i % 2 ? "quadriculado" : "papel" : "nenhuma", hv(e, e.opcoes.composicao), gv(e, e.opcoes.rabiscos);
		},
		composicao: (e, t) => {
			hv(e, t), gv(e, e.opcoes.rabiscos);
		},
		bordas: (e, t) => {
			e.acabamento({ bordas: t });
			let n = t === "limpo" ? 0 : t === "rasgado" ? 20 : 15;
			e.c.imagem && (e.c.imagem.contorno = n);
			for (let t of e.c.itens) t.tipo === "imagem" && t.id.startsWith("e-org") && (t.contorno = n);
		},
		rabiscos: (e, t) => gv(e, t),
		sombra: (e, t) => {
			e.acabamento({ sombra: {
				sem: 0,
				leve: 1,
				levantado: 2
			}[t] });
		}
	}
}, 
// src/estilos/documentario-25d.ts
ey = {
	misterioso: [
		"frio",
		1.05,
		"calma"
	],
	emocionante: [
		"quente",
		.8,
		"pulso"
	],
	solene: [
		"nenhum",
		.95,
		"calma"
	],
	nostalgico: [
		"antigo",
		.75,
		"calma"
	]
}, ty = {
	"foco-de-galeria": "galeria",
	janela: "janela",
	noite: "noite",
	"luz-de-vela": "vela"
}, ny = {
	suave: .6,
	media: 1.3,
	forte: 2
}, ry = (e) => [
	{
		x: 540,
		y: 1330,
		e: 1.1
	},
	{
		x: 690,
		y: 1290,
		e: 1
	},
	{
		x: 400,
		y: 1310,
		e: 1.02
	},
	{
		x: 540,
		y: 1430,
		e: 1.36
	},
	{
		x: 760,
		y: 1470,
		e: .8
	},
	{
		x: 360,
		y: 1380,
		e: 1.2
	},
	{
		x: 560,
		y: 1500,
		e: .76
	}
][e.i % 7];
function iy(e) {
	let { c: t } = e, n = ry(e), r = ny[e.opcoes.profundidade], i = e.opcoes.elementos;
	e.sorte;
	let a = u0(e, {
		desfoque: +(r * r * 1.3).toFixed(1),
		profundidade: .3
	});
	e.limpar("mol"), e.limpar("pap"), t.fundo = "tinta", t.luz = a ? 0 : .35, t.textura = "nenhuma", t.forma.tipo = "nenhuma", t.particulas = i === "poeira-no-ar" ? "poeira" : "nenhuma", t.imagem && Object.assign(t.imagem, {
		x: n.x,
		y: n.y,
		escala: n.e,
		rotacao: 0,
		sombra: "solta",
		moldura: i === "molduras" ? "quadro" : "nenhuma",
		contorno: 0,
		cobrir: !1,
		veu: 0
	}), i === "molduras" && t.imagem && Object.assign(t.imagem, {
		y: 1180,
		escala: .98,
		rotacao: e.i % 2 ? 1.5 : -1.5
	});
	let o = e.imagens.slice(1).concat(e.imagens.slice(0, 1)).filter(Boolean);
	i === "fotos-antigas" && o.length && [
		[
			215,
			1e3,
			.46,
			-11,
			.55
		],
		[
			880,
			940,
			.42,
			9,
			.5
		],
		[
			900,
			1560,
			.5,
			14,
			.7
		]
	].forEach(([t, n, i, a, s], c) => e.item("mol", {
		tipo: "imagem",
		nome: "Foto antiga",
		arquivo: o[c % o.length],
		moldura: "foto",
		x: t,
		y: n,
		escala: i,
		rotacao: a,
		profundidade: s,
		desfoque: c === 2 ? 0 : r * 2,
		sombra: "solta",
		som: c ? "nenhum" : "papel",
		inicio: .15 + c * .18,
		entrada: {
			tipo: "girar-queda",
			duracao: .7,
			intensidade: .5,
			curva: "expo.out"
		}
	})), i === "papel-rasgado" && [
		[
			540,
			1880,
			1500,
			420,
			0,
			1.35,
			"papel"
		],
		[
			90,
			1180,
			420,
			560,
			-9,
			.6,
			"destaque"
		],
		[
			1010,
			900,
			420,
			460,
			8,
			.55,
			"papel"
		]
	].forEach(([t, n, r, i, a, o, s], c) => e.item(c ? "mol" : "pap", {
		tipo: "forma",
		nome: "Papel rasgado",
		forma: "papel",
		x: t,
		y: n,
		largura: r,
		altura: i,
		rotacao: a,
		cor: s,
		profundidade: o,
		som: "nenhum",
		inicio: .05 + c * .1,
		entrada: {
			tipo: "deslizar",
			direcao: c === 0 ? "baixo" : c === 1 ? "esquerda" : "direita",
			duracao: .7
		}
	}));
	let s = e.letras;
	Object.assign(t.texto, {
		x: 60,
		y: 350,
		largura: 960,
		alturaMax: s <= 9 ? 270 : 360,
		modo: "palavra"
	}), t.camera.espalhar = r, p0(e);
}
var ay = (e) => {
	let { c: t } = e, n = ey[e.opcoes.clima], r = ry(e);
	t.iluminacao = {
		tipo: ty[e.opcoes.luz],
		forca: n[1],
		x: t.imagem ? r.x : 540,
		y: t.imagem ? r.y - 170 : 1e3,
		filtro: n[0]
	}, e.acabamento({ grao: e.opcoes.clima === "nostalgico" ? .75 : .35 }), t.texto.cor = "papel", t.texto.corDestaque = e.contraste(e.cor("destaque"), e.cor("tinta")) >= 5 ? "auto" : "papel", e.principal && e.primeira && (e.r.audio.musica = n[2]), Object.assign(t.movimento, {
		entrada: e.opcoes.clima === "emocionante" ? V(e, [
			"impacto",
			"deslizar",
			"crescer"
		]) : V(e, [
			"subir-desfoque",
			"surgir",
			"deslizar",
			"subir-desfoque",
			"crescer"
		]),
		velocidade: e.opcoes.clima === "emocionante" ? 1.1 : .7,
		intensidade: .5
	});
}, oy = {
	id: "documentario-25d",
	nome: "Documentário 2.5D",
	como: "Foto separada em camadas, com profundidade, luz de cena e câmera passeando",
	bom: "História, arte, biografias, mistério",
	grupo: "Contar",
	pronto: !0,
	clipe: !0,
	fontes: "gloock+instrument-sans",
	trilha: "calma",
	desenhoPadrao: "foto-realista",
	desenhosRecomendados: [
		"foto-realista",
		"3d-cinema",
		"foto-pb-grao",
		"tinta-oleo",
		"gravura-antiga"
	],
	opcoes: [
		B("clima", "Clima", "misterioso=Misterioso, emocionante=Emocionante, solene=Solene, nostalgico=Nostálgico"),
		B("luz", "Luz", "foco-de-galeria=Foco de galeria, janela=Janela, noite=Noite, luz-de-vela=Luz de vela"),
		B("camera", "Câmera", "variada=Variada, aproximar=Aproximar, afastar=Afastar, lateral=Lateral, sobrevoo=Sobrevoo", { noEditor: !0 }),
		B("elementos", "Elementos", "poeira-no-ar=Poeira no ar, fotos-antigas=Fotos antigas, papel-rasgado=Papel rasgado, molduras=Molduras"),
		B("profundidade", "Profundidade", "media=Média, suave=Suave, forte=Forte", { noEditor: !0 })
	],
	base: (e) => {
		let { c: t } = e;
		t.luz = 0, t.texto.sombra = 1, t.movimento = {
			...t.movimento,
			entrada: "subir-desfoque",
			curva: "cubic.out",
			intensidade: .5,
			velocidade: .7,
			atraso: 110,
			direcao: "auto"
		}, t.camera = {
			tipo: "aproximar",
			intensidade: 1.3,
			vida: 1,
			espalhar: 1.3
		}, t.transicao = e.primeira ? {
			tipo: "corte",
			duracao: .4
		} : {
			tipo: V(e, [
				"chicote",
				"zoom-desfoque",
				"corte",
				"piscada"
			]),
			duracao: .6
		};
	},
	regras: {
		clima: ay,
		luz: ay,
		camera: (e, t) => {
			e.c.camera = {
				...e.c.camera,
				tipo: t === "lateral" ? e.i % 2 ? "orbita" : "deslocar" : t === "variada" ? V(e, [
					"aproximar",
					"orbita",
					"aproximar",
					"afastar",
					"deslocar",
					"sobrevoo"
				]) : t,
				intensidade: t === "lateral" ? 1.5 : 1.4
			};
		},
		elementos: iy,
		profundidade: iy
	}
}, sy = {
	id: "cena-3d",
	nome: "Cena 3D",
	como: "Um mundo em 3D com a câmera andando por dentro",
	bom: "Imóveis, lojas, produtos, maquetes, segurança",
	grupo: "Vender",
	pronto: !1,
	desenhoPadrao: "3d-fofo",
	desenhosRecomendados: [
		"3d-fofo",
		"3d-cinema",
		"cor-chapada"
	],
	opcoes: [
		{
			id: "lugar",
			rotulo: "Lugar",
			tipo: "escolha",
			valores: [
				{
					id: "maquete",
					nome: "Maquete"
				},
				{
					id: "loja",
					nome: "Loja"
				},
				{
					id: "casa",
					nome: "Casa"
				},
				{
					id: "estudio",
					nome: "Estúdio"
				}
			],
			padrao: "maquete",
			efeito: "claude"
		},
		{
			id: "camera",
			rotulo: "Câmera",
			tipo: "escolha",
			valores: [
				{
					id: "passeio",
					nome: "Passeio"
				},
				{
					id: "giro",
					nome: "Giro em volta"
				},
				{
					id: "sobrevoo",
					nome: "Sobrevoo"
				}
			],
			padrao: "passeio",
			efeito: "claude",
			noEditor: !0
		},
		{
			id: "luz",
			rotulo: "Luz",
			tipo: "escolha",
			valores: [
				{
					id: "dia",
					nome: "Dia"
				},
				{
					id: "fim-de-tarde",
					nome: "Fim de tarde"
				},
				{
					id: "noite",
					nome: "Noite"
				}
			],
			padrao: "dia",
			efeito: "claude"
		},
		{
			id: "material",
			rotulo: "Material",
			tipo: "escolha",
			valores: [
				{
					id: "fosco",
					nome: "Fosco"
				},
				{
					id: "realista",
					nome: "Realista"
				},
				{
					id: "papel",
					nome: "Papel"
				}
			],
			padrao: "fosco",
			efeito: "claude"
		}
	]
}, 
// src/estilos/produto-camadas.ts
cy = [
	"tinta",
	"destaque",
	"papel",
	"tinta",
	"destaque",
	"papel"
], ly = (e) => e.ultima ? "fecho" : e.primeira ? "abertura" : e.fatias ? "etiquetas" : V(e, [
	"mesa",
	"etiquetas",
	"close",
	"etiquetas",
	"mesa",
	"close",
	"etiquetas"
]), uy = (e, t) => t === "variado" ? e.i < 2 || e.ultima ? "desmontar" : V(e, [
	"desmontar",
	"girar",
	"cair-em-camadas",
	"abrir-fechar",
	"montar"
]) : t, dy = (e) => [
	"destaque",
	"papel",
	"tinta"
].find((t) => t !== e.c.fundo && e.contraste(e.cor(t), e.cor(e.c.fundo)) >= 1.5) ?? "papel", fy = (e) => {
	(function(e, t) {
		let { c: n } = e;
		e.limpar("fun");
		let r = t === "circulo-atras" || t === "raios";
		n.fundo = t === "cor-unica" ? "papel" : cy[e.i % cy.length], n.textura = t === "raios" ? "raios" : "nenhuma";
		let i = dy(e);
		u0(e, { desfoque: 14 }), n.forma = {
			tipo: t === "circulo-atras" ? "circulo" : "nenhuma",
			cor: i,
			tamanho: 900,
			dx: 0,
			dy: 90
		}, t === "duas-cores" && e.item("fun", {
			tipo: "forma",
			nome: "Faixa",
			forma: "quadrado",
			x: 540,
			y: 1650,
			largura: 1500,
			altura: 900,
			cor: i,
			rotacao: e.i % 2 ? -7 : 7,
			profundidade: .4,
			som: "nenhum",
			inicio: 0,
			entrada: {
				tipo: "deslizar",
				direcao: "baixo",
				duracao: .5
			}
		}), n.iluminacao = {
			...n.iluminacao,
			tipo: "estudio",
			x: 540,
			y: 1150,
			forca: r ? .75 : .5
		}, !n.imagem || n.partes.imagem.oculto;
	})(e, e.opcoes.fundo), function(e) {
		let { c: t } = e, n = e.opcoes, r = ly(e), i = [
			"beneficio",
			"numero",
			"preco"
		].includes(n.etiquetas) && !e.camadas.some((e) => e[n.etiquetas]) ? "nome" : n.etiquetas, a = !!t.imagem && !e.fatias, o = uy(e, n.movimento);
		e.limpar("cam"), e.limpar("eti"), e.limpar("fio"), e.limpar("voa"), t.imagem && (t.partes.imagem.oculto = !a, Object.assign(t.imagem, {
			x: 540,
			y: 1200,
			escala: .98,
			sombra: "chao",
			rotacao: 0
		}));
		let s = e.letras > 10;
		if (Object.assign(t.texto, {
			x: 60,
			y: 350,
			largura: 960,
			alturaMax: s ? 380 : 330,
			modo: "padrao",
			tamanho: 1
		}), a) {
			p0(e);
			return;
		}
		let c = s ? 860 : 800, l = e.i % 2 ? 1 : -1, u = +n["quantidade-de-camadas"], d = {
			quantas: u,
			lado: l,
			mov: o
		};
		if (r === "abertura") c0(e, {
			...d,
			cx: 540,
			...s0(e, u, 700, c, 1700, .26),
			etiqueta: "sem-etiqueta",
			foco: !1,
			em: .35
		});
		else if (r === "fecho") c0(e, {
			...d,
			cx: 540,
			...s0(e, u, 760, c, 1700, .2),
			etiqueta: "sem-etiqueta",
			foco: !1,
			mov: o === "desmontar" ? "montar" : o,
			em: .3
		});
		else if (r === "mesa") {
			let n = Array.from({ length: Math.min(6, u, e.camadas.length) }, (t, n, r = Math.min(6, u, e.camadas.length)) => e.camadas[r === 1 ? 0 : Math.round(n * (e.camadas.length - 1) / (r - 1))]), r = Math.ceil(n.length / 2), a = (1700 - c) / r, o = Math.min(.46, a / 1e3);
			n.forEach((r, s) => {
				let l = n.length % 2 == 1 && s === n.length - 1 ? 540 : s % 2 ? 790 : 290, u = c + a * (Math.floor(s / 2) + .42);
				e.item("cam", {
					tipo: "imagem",
					nome: r.nome,
					arquivo: r.arquivo,
					x: l,
					y: u,
					escala: o,
					rotacao: (s % 2 ? 1 : -1) * (4 + s % 3 * 3),
					sombra: "solta",
					profundidade: .85 + s % 3 * .12,
					som: s % 2 ? "nenhum" : "auto",
					inicio: +(.15 + s * .12).toFixed(2),
					entrada: {
						tipo: s % 2 ? "girar-queda" : "crescer",
						duracao: .5,
						curva: "back.out"
					},
					enfase: {
						tipo: "flutuar",
						intensidade: .5,
						velocidade: .7
					}
				});
				let d = i === "sem-etiqueta" ? "" : r[i] || r.nome;
				d && e.item("eti", {
					tipo: "texto",
					nome: `Etiqueta ${d}`,
					texto: d,
					x: l,
					y: u + a * .4,
					largura: 440,
					tamanho: d.length > 15 ? 36 : 44,
					papel: "texto",
					modo: "bloco",
					fundo: "nenhum",
					cor: e.contraste(e.cor("papel"), e.cor(t.fundo)) > e.contraste(e.cor("tinta"), e.cor(t.fundo)) ? "papel" : "tinta",
					profundidade: 1,
					inicio: +(.4 + s * .12).toFixed(2),
					som: "nenhum",
					entrada: {
						tipo: "surgir",
						duracao: .3
					}
				});
			}), t.forma.tipo !== "nenhuma" && (t.forma.tipo = "nenhuma");
		} else if (r === "close") {
			let n = Math.min(e.camadas.length - 1, Math.max(0, Math.round((e.camadas.length - 1) * e.sorte(3)))), r = e.camadas[n], a = e.camadas.findIndex((e) => e.id === t.camada || !!e.nome && (t.texto.destaque + " " + t.texto.linha + " " + t.fala).toLowerCase().includes(e.nome.toLowerCase())), s = a >= 0 ? e.camadas[a] : r, c = e.camadas.filter((e) => e !== s);
			[
				[
					210,
					1580,
					.42,
					24
				],
				[
					900,
					860,
					.36,
					30
				],
				[
					930,
					1640,
					.5,
					34
				]
			].forEach(([t, n, r, i], a) => {
				let o = c[a * 2 % Math.max(1, c.length)];
				o && e.item("voa", {
					tipo: "imagem",
					nome: o.nome,
					arquivo: o.arquivo,
					x: t,
					y: n,
					escala: r,
					desfoque: i,
					profundidade: a === 2 ? 1.4 : .5,
					sombra: "nenhuma",
					som: "nenhum",
					rotacao: (a - 1) * 14,
					inicio: 0,
					entrada: {
						tipo: "surgir",
						duracao: .4
					},
					enfase: {
						tipo: "flutuar",
						intensidade: .9,
						velocidade: .7
					}
				});
			}), e.item("cam", {
				tipo: "imagem",
				nome: s.nome,
				arquivo: s.arquivo,
				x: 540,
				y: 1270,
				escala: 1,
				sombra: "solta",
				profundidade: 1.1,
				inicio: .05,
				entrada: {
					tipo: o === "girar" ? "girar-queda" : "subir-desfoque",
					duracao: .6,
					curva: "back.out"
				},
				enfase: {
					tipo: "flutuar",
					intensidade: .7,
					velocidade: .8
				},
				caminho: {
					tipo: "abrir",
					rotacao: -7,
					escala: 1.08,
					inicio: .6,
					duracao: 2.6,
					curva: "cubic.out"
				}
			});
			let l = {
				nome: s.nome,
				beneficio: s.beneficio || s.nome,
				numero: s.numero || s.nome,
				preco: s.preco || s.nome,
				"sem-etiqueta": ""
			}[i] ?? "";
			l && l.toLowerCase() !== t.texto.destaque.replace(/[.!?,]/g, "").toLowerCase() && e.item("eti", {
				tipo: "texto",
				nome: "Etiqueta",
				texto: l,
				x: 540,
				y: 1545,
				largura: 860,
				tamanho: l.length > 14 ? 62 : 84,
				papel: "texto",
				modo: "bloco",
				fundo: dy(e),
				profundidade: 1,
				inicio: .7,
				som: "nenhum",
				entrada: {
					tipo: "crescer",
					duracao: .4,
					curva: "back.out"
				}
			});
		} else {
			t.forma.tipo !== "nenhuma" && Object.assign(t.forma, {
				dx: i === "sem-etiqueta" ? 0 : -l * 220,
				tamanho: i === "sem-etiqueta" ? 860 : 540,
				dy: 80
			});
			let n = i === "sem-etiqueta", r = n ? 640 : 520;
			c0(e, {
				...d,
				cx: n ? 540 : 540 - l * 190,
				...s0(e, u, r, c, 1690, .42),
				etiqueta: i,
				foco: !0
			});
		}
		p0(e);
	}(e), function(e, t) {
		let { c: n } = e;
		e.limpar("sol");
		let r = ly(e);
		n.particulas = t === "respingos" ? "respingos" : t === "fumaca" ? "vapor" : t === "brilho" ? "brilhos" : "nenhuma", t === "ingredientes-voando" && e.camadas.length && !e.fatias && r !== "etiquetas" && ([
			[
				140,
				1e3,
				.17,
				9,
				.6,
				-24
			],
			[
				945,
				1190,
				.2,
				0,
				1.2,
				18
			],
			[
				130,
				1660,
				.26,
				16,
				1.4,
				12
			],
			[
				960,
				1700,
				.19,
				10,
				1.3,
				-30
			],
			[
				900,
				800,
				.14,
				12,
				.5,
				40
			]
		].forEach(([t, n, r, i, a, o], s) => {
			let c = e.camadas[(s * 2 + 1 + e.i) % e.camadas.length];
			e.item("sol", {
				tipo: "imagem",
				nome: c.nome,
				arquivo: c.arquivo,
				x: t,
				y: n,
				escala: r,
				desfoque: i,
				rotacao: o,
				profundidade: a,
				sombra: i ? "nenhuma" : "solta",
				som: "nenhum",
				inicio: .2 + s * .05,
				entrada: { tipo: "nenhuma" },
				caminho: {
					tipo: "fechar",
					dx: (540 - t) * .9,
					dy: (1180 - n) * .9,
					rotacao: 160,
					escala: .4,
					inicio: .2,
					duracao: .9,
					curva: "expo.out"
				},
				enfase: {
					tipo: "flutuar",
					intensidade: 1.1,
					velocidade: .6
				}
			});
		}), n.ordem = [
			...e.ids("cen"),
			...e.ids("fun"),
			"forma",
			...e.ids("sol").filter((e, t) => t !== 2 && t !== 3),
			...n.ordem.filter((e) => !/^e-(cen|fun|sol)|^forma$/.test(e)),
			...e.ids("sol").filter((e, t) => t === 2 || t === 3)
		]);
	}(e, e.opcoes.detalhes);
}, py = {
	id: "produto-camadas",
	nome: "Produto em camadas",
	como: "O produto se desmonta e remonta, com etiqueta em cada parte",
	bom: "Comida, cosméticos, eletrônicos, roupas, móveis",
	grupo: "Vender",
	pronto: !0,
	clipe: !0,
	fontes: "league-gothic+literata",
	trilha: "suingue",
	desenhoPadrao: "foto-realista",
	desenhosRecomendados: [
		"foto-realista",
		"3d-cinema",
		"3d-fofo",
		"massinha",
		"cor-chapada"
	],
	opcoes: [
		B("movimento", "Movimento", "variado=Variado, desmontar=Desmontar, montar=Montar, cair-em-camadas=Cair em camadas, girar=Girar", { noEditor: !0 }),
		B("quantidade-de-camadas", "Quantidade de camadas", "6=6, 3=3, 4=4, 5=5, 7=7, 8=8"),
		B("etiquetas", "Etiquetas", "nome=Nome, beneficio=Benefício, numero=Número, preco=Preço, sem-etiqueta=Sem etiqueta"),
		B("fundo", "Fundo", "circulo-atras=Círculo atrás, cor-unica=Cor única, duas-cores=Duas cores, raios=Raios"),
		B("detalhes", "Detalhes", "ingredientes-voando=Peças voando, respingos=Respingos, fumaca=Fumaça, brilho=Brilho")
	],
	base: (e) => {
		let { c: t } = e;
		t.luz = 0, t.texto.realce = "cor", e.acabamento({
			grao: .12,
			sombra: 1
		}), t.movimento = {
			...t.movimento,
			entrada: V(e, [
				"subir-desfoque",
				"impacto",
				"deslizar",
				"crescer",
				"subir-desfoque"
			]),
			curva: "expo.out",
			intensidade: .9,
			velocidade: 1.3,
			atraso: 70,
			direcao: "auto"
		}, t.camera = {
			tipo: V(e, [
				"aproximar",
				"orbita",
				"deslocar",
				"afastar"
			]),
			intensidade: .7,
			vida: .7,
			espalhar: 1.3
		}, t.transicao = e.primeira ? {
			tipo: "corte",
			duracao: .4
		} : {
			tipo: [
				"chicote",
				"varrer-cima",
				"zoom-desfoque"
			][e.i % 3],
			duracao: .38
		}, t.imagem && (t.imagem.contorno = 0), fy(e);
	},
	regras: {
		movimento: fy,
		"quantidade-de-camadas": fy,
		etiquetas: fy,
		fundo: fy,
		detalhes: fy
	}
}, 
// src/estilos/cartoon-articulado.ts
my = [
	"extra1",
	"papel",
	"destaque",
	"extra2"
], hy = {
	leve: .45,
	medio: 1,
	muito: 1.8
}, gy = [
	"comemorar",
	"susto",
	"apontar",
	"pular",
	"correr",
	"negar"
], _y = [
	"falar",
	"acenar",
	"pensar",
	"falar"
], e2 = {
	correr: "VUPT!",
	pular: "BOING!",
	comemorar: "UHUU!",
	susto: "OPA!",
	apontar: "ALI!",
	acenar: "OI!",
	pensar: "HMM…",
	negar: "NÃO!",
	triste: "PUXA…",
	falar: "BLÁ BLÁ",
	andar: "TOC TOC",
	parado: "PLIM!"
};
function t2(e) {
	let { c: t } = e, n = e.opcoes, r = hy[n.exagero], i = n.personagens === "1" ? 1 : n.personagens === "2" ? 2 : 3, a = e.i % 3 == 2 && i === 1;
	if (t.forma.tipo = "nenhuma", t.partes.imagem.oculto = !0, t.fundo = n.cenario === "cor-unica" ? "destaque" : my[e.i % 4], n.cenario === "completo" && u0(e) || (n.cenario === "completo" ? d0(e, e.i % 2 ? "cidade" : "natureza", 1580) : n.cenario === "simples" ? f0(e, 1550, t.fundo === "papel" ? "extra1" : "papel") : e.limpar("cen")), t.textura = n.cenario === "simples" ? e.i % 2 ? "pontos" : "raios" : "nenhuma", l0(e, {
		chao: a ? 1910 : 1640,
		altura: (a ? 1130 : 880) - (e.letras > 9 ? 70 : 0),
		quantos: i,
		xs: i === 1 && ["baloes", "onomatopeias"].includes(n.efeitos) ? [540 - (e.i % 2 ? 1 : -1) * 150] : void 0,
		exagero: r,
		acoes: n.expressoes === "discretas" ? _y : gy,
		entra: V(e, [
			"subir-desfoque",
			"girar-queda",
			"deslizar",
			"crescer",
			"girar-queda"
		])
	}), n.expressoes === "discretas") for (let e of t.itens) e.id.startsWith("e-ator") && [
		"susto",
		"pular",
		"comemorar",
		"correr"
	].includes(e.acao) && (e.acao = "falar");
	let o = e.letras;
	Object.assign(t.texto, {
		x: 60,
		y: 340,
		largura: 960,
		alturaMax: o <= 9 ? 240 : 320,
		modo: "padrao"
	}), n2(e);
}
function n2(e) {
	let { c: t } = e, n = e.opcoes.efeitos, r = V(e, [
		n,
		n,
		n === "estrelas" ? "onomatopeias" : "estrelas",
		n,
		"nenhum"
	]), i = e.i % 2 ? 1 : -1, a = e.ids("ator")[0], o = t.itens.find((e) => e.id === a);
	e.limpar("efe"), e.limpar("vel");
	let s = e.ids("ator").length === 2 ? 540 : 540 + i * 320, c = 850 + (e.letras > 9 ? 40 : 0), l = e.cor(t.fundo), u = o0(e, l), d = (t) => e.item("efe", {
		som: "nenhum",
		profundidade: 1.05,
		...t
	});
	if (r === "linhas-de-velocidade") e.item("vel", {
		tipo: "forma",
		nome: "Linhas de velocidade",
		forma: "linhas-velocidade",
		x: 540 - i * 60,
		y: 1180,
		largura: 1300,
		altura: 760,
		cor: u,
		opacidade: .75,
		profundidade: .7,
		som: "vento",
		inicio: 0,
		fim: .95,
		entrada: { tipo: "nenhuma" },
		saida: {
			tipo: "sumir",
			duracao: .25
		}
	});
	else if (r === "baloes") {
		let e = t.fala && t.fala.length <= 34 ? t.fala : e2[o?.acao ?? "parado"];
		d({
			tipo: "forma",
			nome: "Balão",
			forma: "balao",
			x: s,
			y: c,
			largura: 380,
			altura: 230,
			cor: "#ffffff",
			inicio: .45,
			entrada: {
				tipo: "crescer",
				duracao: .45,
				curva: "back.out"
			},
			som: "gota"
		}), d({
			tipo: "texto",
			nome: "Fala",
			texto: e,
			x: s,
			y: c - 22,
			largura: 320,
			tamanho: e.length > 14 ? 46 : 72,
			cor: "#17120e",
			fundo: "nenhum",
			modo: "bloco",
			inicio: .55,
			entrada: {
				tipo: "crescer",
				duracao: .35,
				curva: "back.out"
			}
		});
	} else if (r === "estrelas") [
		[
			-330,
			860,
			120,
			0
		],
		[
			-120,
			760,
			84,
			1
		],
		[
			140,
			770,
			96,
			2
		],
		[
			345,
			880,
			130,
			3
		],
		[
			400,
			1130,
			78,
			4
		],
		[
			-410,
			1120,
			80,
			5
		]
	].forEach(([t, n, r, i]) => d({
		tipo: "forma",
		nome: "Estrela",
		forma: "estrela",
		x: 540 + t,
		y: n,
		largura: r,
		altura: r,
		cor: i % 2 ? u : e.contraste(e.cor("destaque"), l) > 1.6 ? "destaque" : u,
		inicio: .3 + i * .07,
		entrada: {
			tipo: "crescer",
			duracao: .4,
			curva: "elastica"
		},
		enfase: {
			tipo: "balancar",
			intensidade: 2,
			velocidade: 1.3
		},
		rotacao: i * 13
	}));
	else if (r === "onomatopeias") {
		let t = e2[o?.acao ?? "parado"];
		d({
			tipo: "forma",
			nome: "Explosão",
			forma: "explosao",
			x: s,
			y: c,
			largura: 430,
			altura: 340,
			cor: e.contraste(e.cor("destaque"), l) > 1.4 ? "destaque" : "extra2",
			rotacao: i * 6,
			inicio: .4,
			entrada: {
				tipo: "crescer",
				duracao: .4,
				curva: "back.out"
			},
			enfase: {
				tipo: "tremer",
				intensidade: .3
			},
			som: "estalo"
		}), d({
			tipo: "texto",
			nome: "Onomatopeia",
			texto: t,
			x: s,
			y: c,
			largura: 400,
			tamanho: 84,
			cor: "#17120e",
			fundo: "nenhum",
			modo: "bloco",
			rotacao: i * -7,
			inicio: .45,
			entrada: {
				tipo: "crescer",
				duracao: .35,
				curva: "back.out"
			}
		});
	}
	p0(e);
}
var r2 = {
	id: "cartoon-articulado",
	nome: "Cartoon articulado",
	como: "Personagem anda, gesticula e mexe a boca, com movimento elástico",
	bom: "Humor, redes sociais, público jovem",
	grupo: "Personagens",
	pronto: !0,
	clipe: !0,
	fontes: "titan-one+familjen-grotesk",
	trilha: "suingue",
	desenhoPadrao: "cartoon",
	desenhosRecomendados: [
		"cartoon",
		"3d-cinema",
		"quadrinhos",
		"rabisco",
		"cor-chapada",
		"massinha"
	],
	opcoes: [
		B("exagero", "Exagero", "medio=Médio, leve=Leve, muito=Muito"),
		B("personagens", "Personagens", "1=1, 2=2, 3-ou-mais=3 ou mais"),
		B("cenario", "Cenário", "simples=Simples, completo=Completo, cor-unica=Cor única"),
		B("expressoes", "Expressões", "caricatas=Caricatas, discretas=Discretas"),
		B("efeitos", "Efeitos", "linhas-de-velocidade=Linhas de velocidade, baloes=Balões, estrelas=Estrelas, onomatopeias=Onomatopeias")
	],
	base: (e) => {
		let { c: t } = e;
		t.luz = 0, t.particulas = "nenhuma", t.texto.realce = "nenhum", e.acabamento({
			grao: 0,
			sombra: 1
		}), t.movimento = {
			...t.movimento,
			entrada: V(e, [
				"crescer",
				"impacto",
				"girar-queda",
				"crescer",
				"deslizar"
			]),
			curva: "elastica",
			intensidade: 1,
			velocidade: .65,
			atraso: 90,
			direcao: "auto"
		}, t.camera = {
			tipo: V(e, [
				"aproximar",
				"deslocar",
				"afastar",
				"orbita"
			]),
			intensidade: .8,
			vida: .4,
			espalhar: 1.4
		}, t.transicao = e.primeira ? {
			tipo: "corte",
			duracao: .4
		} : {
			tipo: V(e, [
				"circulo",
				"deslizar",
				"chicote"
			]),
			duracao: .42
		};
	},
	regras: {
		exagero: t2,
		personagens: t2,
		cenario: t2,
		expressoes: t2,
		efeitos: n2
	}
}, i2 = {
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
			efeito: "imediato",
			noEditor: !0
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
}, a2 = {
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
}, o2 = {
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
			efeito: "imediato",
			noEditor: !0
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
}, s2 = {
	id: "mascote-apresentador",
	nome: "Mascote apresentador",
	como: "O mascote pisa, segura e defende o produto real",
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
				id: "enviado-ou-novo",
				nome: "O que enviei, ou um novo"
			}, {
				id: "criar-novo",
				nome: "Criar novo"
			}],
			padrao: "enviado-ou-novo",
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
			padrao: "voz-do-mascote",
			efeito: "imediato"
		}
	]
}, c2 = {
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
			efeito: "imediato",
			noEditor: !0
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
}, l2 = {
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
			efeito: "imediato",
			noEditor: !0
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
}, u2 = {
	id: "explicativo-editorial",
	nome: "Estilo Vox",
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
}, 
// src/estilos/de-referencia.ts
H = (e, t, n = "suingue") => ({
	...e,
	pronto: !0,
	clipe: !0,
	fontes: t,
	trilha: n,
	base: r2.base,
	regras: Object.fromEntries(e.opcoes.map((e) => [e.id, () => {}]))
}), d2 = B("personagens", "Personagens", "1=1, 2=2, 3-ou-mais=3 ou mais"), f2 = B("exagero", "Exagero", "muito=Muito, medio=Médio, leve=Leve"), p2 = [
	H({
		id: "massinha",
		nome: "Massinha",
		como: "Bonecos e objetos de massa, com marcas de dedo, movidos quadro a quadro",
		bom: "Comida, infantil, produtos, humor",
		grupo: "Personagens",
		desenhoPadrao: "massinha",
		desenhosRecomendados: [
			"massinha",
			"feltro",
			"3d-fofo"
		],
		opcoes: [
			f2,
			d2,
			B("cenario", "Cenário", "completo=Completo, simples=Simples, cor-unica=Cor única"),
			B("luz", "Luz", "estudio=Estúdio, janela=Janela, noite=Noite")
		]
	}, "chango+familjen-grotesk"),
	H({
		id: "cartoon-anos-40",
		nome: "Cartoon anos 40",
		como: "Pose esticada, fundo pintado, foco de luz e transformação na fumaça",
		bom: "Humor, restaurantes, lançamentos",
		grupo: "Personagens",
		desenhoPadrao: "pintado-anos-40",
		desenhosRecomendados: [
			"pintado-anos-40",
			"cartoon",
			"guache"
		],
		opcoes: [
			f2,
			B("luz", "Luz", "foco=Foco de luz, noite=Noite, dia=Dia"),
			B("plateia", "Alguém assiste na frente", "com=Sim, sem=Não"),
			B("virada", "Virada", "transformacao=Transformação, correria=Correria, queda=Queda")
		]
	}, "chango+familjen-grotesk"),
	H({
		id: "desenho-tv-anos-60",
		nome: "Desenho de TV anos 60",
		como: "Traço de tinta, papel, casa cheia de detalhes e uma piada no fundo",
		bom: "Família, casa, comida, histórias do dia a dia",
		grupo: "Personagens",
		desenhoPadrao: "tinta-anos-60",
		desenhosRecomendados: [
			"tinta-anos-60",
			"quadrinhos",
			"cartoon"
		],
		opcoes: [
			B("piada", "Piada no fundo", "com=Com, sem=Sem"),
			B("cenario", "Cenário", "cheio=Cheio de detalhes, simples=Simples"),
			d2,
			B("papel", "Textura de papel", "media=Média, leve=Leve, forte=Forte")
		]
	}, "gorditas+familjen-grotesk"),
	H({
		id: "ilustracao-vintage",
		nome: "Ilustração vintage",
		como: "Personagem fala com quem assiste, troca de expressão e mostra o produto",
		bom: "Vendas, comida, beleza, moda",
		grupo: "Vender",
		desenhoPadrao: "vintage-luz-quente",
		desenhosRecomendados: [
			"vintage-luz-quente",
			"guache",
			"cor-chapada"
		],
		opcoes: [
			B("produto", "Close no produto", "com=Com, sem=Sem"),
			B("luz", "Luz", "fim-de-tarde=Fim de tarde, manha=Manhã, noite=Noite"),
			B("fala", "Personagem fala", "camera=Com quem assiste, outro=Com outro personagem"),
			B("plano", "Plano", "cintura=Da cintura para cima, rosto=Mais no rosto, corpo=Corpo inteiro")
		]
	}, "oleo-script+familjen-grotesk", "calma"),
	H(i2, "limelight+familjen-grotesk"),
	H(a2, "gochi-hand+familjen-grotesk"),
	H(o2, "unbounded+rethink-sans", "pulso"),
	H(s2, "titan-one+familjen-grotesk"),
	H(c2, "anybody+rethink-sans", "calma"),
	H(l2, "bricolage-grotesque+dm-mono", "pulso"),
	H(u2, "gloock+instrument-sans", "calma"),
	H({
		id: "editorial-minimalista",
		nome: "Editorial minimalista",
		como: "Um recorte por ideia, muito vazio e uma linha que liga as cenas",
		bom: "Reflexão, saúde, beleza, marca pessoal",
		grupo: "Contar",
		desenhoPadrao: "recorte-editorial",
		desenhosRecomendados: [
			"recorte-editorial",
			"duotone",
			"foto-pb-grao"
		],
		opcoes: [
			B("cor", "Cor", "uma-familia=Uma família de cor, preto-e-branco=Preto e branco com um tom, marca=Cor da marca"),
			B("ligacao", "O que liga as cenas", "linha=Linha fina, circulo=Círculo que vira cena, objeto=Mesmo objeto"),
			B("fundo", "Fundo", "janela=Luz de janela, papel=Papel, liso=Liso")
		]
	}, "gloock+instrument-sans", "calma"),
	H({
		id: "vitrine-editorial",
		nome: "Vitrine editorial",
		como: "Painel de papel com objetos e, depois, o produto no ambiente",
		bom: "Móveis, moda, beleza, joias, flores",
		grupo: "Vender",
		desenhoPadrao: "foto-realista",
		desenhosRecomendados: [
			"foto-realista",
			"foto-cinematografica",
			"recorte-editorial"
		],
		opcoes: [
			B("temas", "Quantos temas", "3=3, 2=2, 4=4", { efeito: "novo-roteiro" }),
			B("gancho", "Abertura", "faixas=Faixas que se abrem, painel=Painel de objetos, ambiente=Ambiente completo"),
			B("luz", "Luz", "janela=Sol de janela, noite=Noite, estudio=Estúdio"),
			B("papel", "Papel", "claro=Claro, pardo=Pardo, cor=Da cor da marca")
		]
	}, "gloock+instrument-sans", "calma")
], 
// src/estilos/animacao-classica.ts
m2 = {
	aventura: {
		trilha: "suingue",
		luz: "entardecer",
		acoes: [
			"andar",
			"apontar",
			"correr",
			"comemorar"
		],
		ex: 1.1
	},
	comedia: {
		trilha: "suingue",
		luz: "nenhuma",
		acoes: [
			"susto",
			"falar",
			"pular",
			"negar"
		],
		ex: 1.7
	},
	romance: {
		trilha: "calma",
		luz: "entardecer",
		acoes: [
			"acenar",
			"falar",
			"pensar",
			"acenar"
		],
		ex: .7
	},
	fantasia: {
		trilha: "calma",
		luz: "noite",
		acoes: [
			"apontar",
			"susto",
			"pular",
			"comemorar"
		],
		ex: 1.1
	},
	"dia-a-dia": {
		trilha: "calma",
		luz: "janela",
		acoes: [
			"falar",
			"pensar",
			"acenar",
			"falar"
		],
		ex: .8
	}
}, h2 = (e) => e.opcoes.planos === "abertos" ? "aberto" : e.opcoes.planos === "proximos" ? "perto" : V(e, [
	"aberto",
	"medio",
	"perto",
	"medio",
	"aberto",
	"perto",
	"medio"
]);
function g2(e) {
	let { c: t } = e, n = e.opcoes, r = m2[n.genero], i = h2(e), a = n.personagens === "1" ? 1 : n.personagens === "2" ? 2 : n.personagens === "3" ? 3 : 4, o = e.ditos ? Math.min(a, e.atores.length) : Math.min(a, i === "perto" ? 2 : 4), s = i === "aberto" ? {
		chao: 1590,
		altura: 760
	} : i === "medio" ? {
		chao: 1700,
		altura: 1e3
	} : o > 1 ? {
		chao: 1760,
		altura: 1120
	} : {
		chao: 2060,
		altura: 1480
	};
	t.partes.imagem.oculto = !0, t.forma.tipo = "nenhuma", t.fundo = n.epoca === "futurista" ? "tinta" : "extra1", u0(e, {
		desfoque: i === "perto" ? 16 : i === "medio" ? 5 : 0,
		profundidade: i === "perto" ? .2 : .4
	}) || (t.fundo = "papel", d0(e, {
		natureza: "natureza",
		casa: "casa",
		cidade: "cidade",
		escola: "escola",
		fantasia: "fantasia",
		descrever: "natureza"
	}[n.cenario] ?? "natureza", Math.min(1640, s.chao - 40))), l0(e, {
		...s,
		quantos: o,
		exagero: r.ex,
		traco: .9,
		passeia: !0,
		acoes: [...r.acoes],
		entra: V(e, [
			"surgir",
			"subir-desfoque",
			"deslizar"
		]),
		xs: i === "perto" && o === 2 ? [310, 780] : o === 1 && i !== "perto" ? [540] : void 0
	});
	let c = r.luz;
	t.iluminacao = {
		...t.iluminacao,
		tipo: r.luz,
		forca: c === "noite" ? .5 : c === "janela" ? .45 : .7,
		x: 540,
		y: 1200,
		filtro: n.epoca === "antiga" ? "antigo" : n.epoca === "futurista" ? "frio" : "nenhum"
	}, t.particulas = n.genero === "fantasia" ? "brilhos" : n.genero === "aventura" || n.genero === "romance" ? "poeira" : "nenhuma", e.principal && e.primeira && (e.r.audio.musica = r.trilha), e.acabamento({ grao: n.epoca === "antiga" ? .8 : .2 }), Object.assign(t.texto, {
		x: 60,
		y: 350,
		largura: 960,
		alturaMax: e.letras <= 9 ? 250 : 340,
		modo: "padrao"
	}), p0(e);
}
var _2 = {
	id: "animacao-classica",
	nome: "Animação clássica",
	como: "Desenho animado com história, cenário, diálogo e movimento quadro a quadro",
	bom: "Histórias, conteúdo infantil, campanhas, séries para redes",
	grupo: "Personagens",
	pronto: !0,
	clipe: !0,
	fontes: "bagel-fat-one+familjen-grotesk",
	trilha: "suingue",
	desenhoPadrao: "cartoon",
	desenhosRecomendados: [
		"cartoon",
		"3d-cinema",
		"guache",
		"aquarela",
		"lapis-de-cor",
		"massinha",
		"anime",
		"infantil"
	],
	opcoes: [
		B("genero", "Gênero", "aventura=Aventura, comedia=Comédia, romance=Romance, fantasia=Fantasia, dia-a-dia=Dia a dia", { efeito: "novo-roteiro" }),
		B("personagens", "Personagens", "2=2, 1=1, 3=3, 4-ou-mais=4 ou mais", { efeito: "novo-roteiro" }),
		B("cenario", "Cenário", "natureza=Natureza, casa=Casa, cidade=Cidade, escola=Escola, fantasia=Fantasia, descrever=Descrever", { efeito: "novas-imagens" }),
		B("planos", "Planos", "variados=Variados, abertos=Abertos, proximos=Próximos", { noEditor: !0 }),
		B("epoca", "Época", "atual=Atual, antiga=Antiga, futurista=Futurista", { efeito: "novas-imagens" })
	],
	base: (e) => {
		let { c: t } = e;
		t.luz = 0, t.texto.sombra = 1, t.cadencia = "dois", t.texto.cor = "papel", t.texto.corDestaque = e.contraste(e.cor("destaque"), e.cor("tinta")) >= 5 ? "destaque" : "papel", t.texto.realce = "cor", e.acabamento({ sombra: 1 }), t.movimento = {
			...t.movimento,
			entrada: V(e, [
				"subir-desfoque",
				"crescer",
				"surgir",
				"deslizar",
				"girar-queda"
			]),
			curva: "back.out",
			intensidade: .6,
			velocidade: .9,
			atraso: 90,
			direcao: "auto"
		}, t.camera = {
			tipo: V(e, [
				"deslocar",
				"aproximar",
				"afastar",
				"orbita",
				"aproximar"
			]),
			intensidade: .9,
			vida: .7,
			espalhar: 1.5
		}, t.transicao = e.primeira ? {
			tipo: "corte",
			duracao: .4
		} : {
			tipo: V(e, [
				"corte",
				"circulo",
				"corte",
				"zoom-desfoque"
			]),
			duracao: .5
		};
	},
	regras: {
		genero: g2,
		personagens: g2,
		cenario: g2,
		planos: g2,
		epoca: g2
	}
}, 
// src/estilos/combinacao.ts
e4 = [{
	id: "animacao-produto",
	nome: "Animação + produto",
	como: "O personagem encontra, toca e abre o produto dentro da história",
	estilos: [
		"animacao-classica",
		"cartoon-articulado",
		"massinha",
		"cartoon-anos-40",
		"desenho-tv-anos-60",
		"ilustracao-vintage",
		"retro-anos-30"
	],
	pronto: !0
}, {
	id: "mascote-produto",
	nome: "Mascote + produto",
	como: "O mascote da marca apresenta o produto",
	estilos: ["mascote-apresentador"],
	pronto: !0
}], t4 = [
	"auto",
	"sem",
	"chega",
	"ao-lado",
	"abre",
	"detalhe",
	"em-cima"
], n4 = 1640, 
// src/estilos/desenhos.ts
U = (e, t, n, r, i) => ({
	id: e,
	nome: t,
	grupo: n,
	motor: !!i,
	tratamento: i ?? "original",
	pedido: r
}), r4 = "fotografia realista e colorida, luz natural lateral, textura nítida, objeto inteiro e isolado", i4 = [
	U("foto-realista", "Realista colorida", "Foto", r4),
	U("foto-cinematografica", "Cinematográfica", "Foto", "fotografia de cinema, contraluz quente, sombras azuladas, pouca profundidade de campo"),
	U("foto-pb-grao", "Preto e branco com grão", "Foto", r4, "foto-grao"),
	U("duotone", "Duotone", "Foto", r4, "duotone"),
	U("recorte-editorial", "Recorte editorial", "Impressão e recorte", "recorte de fotografia de revista em preto e branco, borda branca de tesoura, papel impresso"),
	U("halftone", "Halftone", "Impressão e recorte", r4, "halftone"),
	U("colagem-recortada", "Colagem recortada", "Impressão e recorte", r4, "recortada"),
	U("papel-camadas", "Papel em camadas", "Impressão e recorte", r4, "papel-camadas"),
	U("risografia", "Risografia", "Impressão e recorte", r4, "risografia"),
	U("gravura-antiga", "Gravura antiga", "Impressão e recorte", r4, "gravura"),
	U("cartoon", "Cartoon", "Personagem e ilustração", "desenho cartoon, contorno preto grosso e uniforme, cores vivas, sombra simples"),
	U("cartoon-retro", "Cartoon retrô", "Personagem e ilustração", "desenho animado dos anos 30 em preto e branco, traço de nanquim, formas de borracha"),
	U("quadrinhos", "Quadrinhos", "Personagem e ilustração", "ilustração de quadrinhos, nanquim marcado, retícula de impressão, cores chapadas"),
	U("anime", "Anime", "Personagem e ilustração", "ilustração anime, linha fina e limpa, sombra em dois tons, luz clara"),
	U("infantil", "Infantil", "Personagem e ilustração", "ilustração de livro infantil, formas arredondadas, cores suaves, textura leve de tinta"),
	U("cor-chapada", "Cor chapada", "Personagem e ilustração", "ilustração vetorial em cores chapadas, sem contorno, formas geométricas simples"),
	U("pintado-anos-40", "Pintado anos 40", "Personagem e ilustração", "desenho animado de cinema dos anos 40: personagem caricato de silhueta alongada e curva, contorno fino marrom-escuro de espessura variada, sombra pintada suave com volume, mão e rosto expressivos; cenário pintado a guache com pinceladas discretas, foco de luz quente, resto na penumbra e brilho no chão"),
	U("tinta-anos-60", "Tinta anos 60", "Personagem e ilustração", "desenho humorístico de televisão e jornal dos anos 60: contorno de nanquim preto um pouco irregular, cor chapada com hachura fina e pontilhado, papel amarelado com textura, paleta mostarda, verde-oliva, vinho e turquesa, objetos de época desenhados um a um"),
	U("vintage-luz-quente", "Vintage luz quente", "Personagem e ilustração", "ilustração publicitária antiga com traço fino marrom, cor cheia com duas sombras recortadas, contorno de luz dourada no cabelo e nos ombros, rosto elegante de olhos grandes; fundo pintado e desfocado, luz de fim de tarde"),
	U("traco-simples", "Traço simples", "Feito à mão", "desenho de linha preta única e fina sobre branco, um detalhe em cor"),
	U("rabisco", "Rabisco", "Feito à mão", r4, "rabisco"),
	U("lapis-de-cor", "Lápis de cor", "Feito à mão", "desenho a lápis de cor, riscos visíveis na mesma direção, papel com textura"),
	U("giz-de-cera", "Giz de cera", "Feito à mão", "desenho a giz de cera, cobertura grossa e falhada, papel aparecendo"),
	U("carvao", "Carvão", "Feito à mão", "desenho a carvão, esfumado, contraste forte, papel cru"),
	U("guache", "Guache", "Pintura", "pintura a guache, pinceladas opacas e visíveis, bordas secas"),
	U("aquarela", "Aquarela", "Pintura", "pintura em aquarela, transparência, manchas de água, papel granulado"),
	U("tinta-oleo", "Tinta a óleo", "Pintura", "pintura a óleo, camada grossa de tinta, marcas de pincel, luz dramática"),
	U("massinha", "Massinha", "3D", "boneco de massinha de modelar, marcas de dedo, luz de estúdio suave"),
	U("3d-fofo", "3D fofo", "3D", "modelo 3D de formas arredondadas, material fosco macio, luz suave de estúdio"),
	U("3d-cinema", "3D de cinema", "3D", "personagem ou objeto em 3D com acabamento de cinema de animação: pele com poros e brilho natural, fios de cabelo e barba separados, tecido com trama visível, expressão exagerada, luz principal quente de lado, contraluz marcando o contorno, sombras suaves"),
	U("feltro", "Feltro ou pelúcia", "3D", "objeto de feltro costurado, fibras visíveis, pontos de linha aparentes")
], a4 = {
	id: "texto-formas",
	nome: "Texto e formas",
	grupo: "Sem imagem",
	motor: !0,
	tratamento: "original",
	pedido: ""
}, o4 = {
	"foto-grao": "foto-pb-grao",
	original: "foto-realista"
}, s4 = (e) => o4[e] ?? e, c4 = (e) => {
	let t = s4(e);
	return t === a4.id ? a4 : i4.find((e) => e.id === t) ?? i4[2];
}, l4 = (e) => {
	let t = c4(e);
	return t.motor ? "foto-realista" : t.id;
}, u4 = (e, t, n) => {
	let r = c4(t);
	return r.motor || r.id === e ? 0 : n;
}, W = (e, t, n, r = "novas-imagens") => {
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
}, d4 = {
	halftone: "Tamanho dos pontos",
	risografia: "Tamanho dos pontos",
	gravura: "Espessura das linhas",
	rabisco: "Espessura do traço",
	"papel-camadas": "Espessura do papel"
}, f4 = {
	medio: 12,
	pequeno: 8,
	grande: 20
};
function p4(e) {
	let t = c4(e), n = [W("luz", "Luz", "Natural, Estúdio, Contraluz"), W("enquadramento", "Enquadramento", "Médio, Perto, Aberto")];
	return t.grupo === "Sem imagem" ? [] : t.motor || t.grupo === "Foto" ? [...d4[t.tratamento] ? [W("ponto", d4[t.tratamento], "Médio, Pequeno, Grande", "imediato")] : [], ...n] : {
		"Impressão e recorte": n,
		"Personagem e ilustração": [
			W("contorno", "Espessura do contorno", "Média, Fina, Grossa"),
			W("sombra", "Sombra", "Simples, Sem, Suave"),
			W("proporcao", "Proporção do corpo", "Natural, Cabeça grande, Alongada"),
			W("detalhe", "Nível de detalhe", "Médio, Baixo, Alto")
		],
		"Feito à mão": [
			W("traco", "Espessura do traço", "Média, Fina, Grossa"),
			W("firmeza", "Traço", "Solto, Firme"),
			W("preenchimento", "Preenchimento", "Parcial, Sem, Completo")
		],
		Pintura: [
			W("pincelada", "Pincelada", "Média, Fina, Larga"),
			W("tinta", "Quantidade de tinta", "Média, Aguada, Grossa"),
			W("suporte", "Suporte", "Papel, Tela")
		],
		"3D": [
			W("brilho", "Brilho", "Suave, Fosco, Forte"),
			W("proporcao", "Proporção", "Fofa, Natural"),
			W("luz", "Tipo de luz", "Estúdio, Janela, Fim de tarde")
		]
	}[t.grupo] ?? [];
}
var m4 = (e, t = {}) => [c4(e).pedido, ...p4(e).filter((e) => e.efeito === "novas-imagens" && t[e.id] && t[e.id] !== e.padrao).map((e) => `${e.rotulo.toLowerCase()}: ${(e.valores.find((n) => n.id === t[e.id]) ?? e.valores[0]).nome.toLowerCase()}`)].filter(Boolean).join("; "), 
// src/estilos/index.ts
h4 = [
	ev,
	sv,
	_v,
	py,
	oy,
	r2,
	_2,
	...p2
], g4 = [...h4, sy], _4 = (e) => e === "colagem-papel" ? "colagem-grafica" : e, e3 = (e) => h4.find((t) => t.id === _4(e)) ?? h4[0], t3 = (e) => Object.fromEntries(e3(e).opcoes.map((e) => [e.id, e.padrao])), n3 = (e, t = {}) => Object.fromEntries(e3(e).opcoes.map((e) => [e.id, e.valores.some((n) => n.id === t[e.id]) ? t[e.id] : e.padrao])), 
// src/nucleo/catalogo.ts
r3 = {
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
	},
	"titan-one+familjen-grotesk": {
		nome: "Titan One + Familjen Grotesk",
		estilo: "cartoon-articulado",
		titulo: {
			familia: "Titan One",
			peso: 400,
			altura: .96
		},
		texto: {
			familia: "Familjen Grotesk",
			peso: 600,
			altura: 1
		}
	},
	"chango+familjen-grotesk": {
		nome: "Chango + Familjen Grotesk",
		estilo: "massinha",
		titulo: {
			familia: "Chango",
			peso: 400,
			altura: .98
		},
		texto: {
			familia: "Familjen Grotesk",
			peso: 600,
			altura: 1
		}
	},
	"gorditas+familjen-grotesk": {
		nome: "Gorditas + Familjen Grotesk",
		estilo: "desenho-tv-anos-60",
		titulo: {
			familia: "Gorditas",
			peso: 700,
			altura: .98
		},
		texto: {
			familia: "Familjen Grotesk",
			peso: 600,
			altura: 1
		}
	},
	"oleo-script+familjen-grotesk": {
		nome: "Oleo Script + Familjen Grotesk",
		estilo: "ilustracao-vintage",
		titulo: {
			familia: "Oleo Script",
			peso: 700,
			altura: 1
		},
		texto: {
			familia: "Familjen Grotesk",
			peso: 600,
			altura: 1
		}
	},
	"limelight+familjen-grotesk": {
		nome: "Limelight + Familjen Grotesk",
		estilo: "retro-anos-30",
		titulo: {
			familia: "Limelight",
			peso: 400,
			altura: 1
		},
		texto: {
			familia: "Familjen Grotesk",
			peso: 600,
			altura: 1
		}
	},
	"gochi-hand+familjen-grotesk": {
		nome: "Gochi Hand + Familjen Grotesk",
		estilo: "explicativo-bonequinhos",
		titulo: {
			familia: "Gochi Hand",
			peso: 400,
			altura: .92
		},
		texto: {
			familia: "Familjen Grotesk",
			peso: 600,
			altura: 1
		}
	},
	"unbounded+rethink-sans": {
		nome: "Unbounded + Rethink Sans",
		estilo: "flat-motion",
		titulo: {
			familia: "Unbounded",
			peso: 800,
			altura: .98
		},
		texto: {
			familia: "Rethink Sans",
			peso: 600,
			altura: 1
		}
	},
	"fredoka+nunito": {
		nome: "Fredoka + Nunito",
		estilo: "massinha",
		titulo: {
			familia: "Fredoka",
			peso: 600,
			altura: .96
		},
		texto: {
			familia: "Nunito",
			peso: 700,
			altura: 1
		}
	},
	"bangers+nunito": {
		nome: "Bangers + Nunito",
		estilo: "cartoon-articulado",
		titulo: {
			familia: "Bangers",
			peso: 400,
			altura: .94,
			caixaAlta: !0
		},
		texto: {
			familia: "Nunito",
			peso: 700,
			altura: 1
		}
	},
	"bebas-neue+manrope": {
		nome: "Bebas Neue + Manrope",
		estilo: "poster-editorial",
		titulo: {
			familia: "Bebas Neue",
			peso: 400,
			altura: .88,
			caixaAlta: !0
		},
		texto: {
			familia: "Manrope",
			peso: 600,
			altura: 1
		}
	},
	"archivo-black+archivo": {
		nome: "Archivo Black + Archivo",
		estilo: "tipografia-animada",
		titulo: {
			familia: "Archivo Black",
			peso: 400,
			altura: .94
		},
		texto: {
			familia: "Archivo",
			peso: 600,
			altura: 1
		}
	},
	"space-grotesk+space-mono": {
		nome: "Space Grotesk + Space Mono",
		estilo: "apresentacao-software",
		titulo: {
			familia: "Space Grotesk",
			peso: 700,
			altura: .96
		},
		texto: {
			familia: "Space Mono",
			peso: 400,
			altura: 1
		}
	},
	"manrope+manrope": {
		nome: "Manrope + Manrope",
		estilo: "apresentacao-software",
		titulo: {
			familia: "Manrope",
			peso: 800,
			altura: .98
		},
		texto: {
			familia: "Manrope",
			peso: 600,
			altura: 1
		}
	},
	"caveat-brush+nunito": {
		nome: "Caveat Brush + Nunito",
		estilo: "explicativo-bonequinhos",
		titulo: {
			familia: "Caveat Brush",
			peso: 400,
			altura: .94
		},
		texto: {
			familia: "Nunito",
			peso: 700,
			altura: 1
		}
	},
	"pacifico+nunito": {
		nome: "Pacifico + Nunito",
		estilo: "ilustracao-vintage",
		titulo: {
			familia: "Pacifico",
			peso: 400,
			altura: 1.1
		},
		texto: {
			familia: "Nunito",
			peso: 700,
			altura: 1
		}
	},
	"playfair-display+manrope": {
		nome: "Playfair Display + Manrope",
		estilo: "editorial-minimalista",
		titulo: {
			familia: "Playfair Display",
			peso: 800,
			altura: 1
		},
		texto: {
			familia: "Manrope",
			peso: 600,
			altura: 1
		}
	},
	"bodoni-moda+manrope": {
		nome: "Bodoni Moda + Manrope",
		estilo: "vitrine-editorial",
		titulo: {
			familia: "Bodoni Moda",
			peso: 700,
			altura: 1
		},
		texto: {
			familia: "Manrope",
			peso: 600,
			altura: 1
		}
	}
}, i3 = [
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
], a3 = (e) => {
	let t = parseInt(e.slice(1), 16);
	return [
		t >> 16,
		t >> 8 & 255,
		t & 255
	].map((e) => e / 255).map((e) => e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4);
}, o3 = (e) => {
	let [t, n, r] = a3(e);
	return .2126 * t + .7152 * n + .0722 * r;
}, s3 = (e, t) => {
	let n = o3(e), r = o3(t);
	return (Math.max(n, r) + .05) / (Math.min(n, r) + .05);
}, 
// src/nucleo/tempo.ts
c3 = {
	linear: (e) => e,
	"cubic.out": (e) => 1 - (1 - e) ** 3,
	"expo.out": (e) => e >= 1 ? 1 : 1 - 2 ** (-10 * e),
	"back.out": (e) => 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2,
	elastica: (e) => e <= 0 ? 0 : e >= 1 ? 1 : 2 ** (-9 * e) * Math.sin((e * 8 - .75) * 2.0944) + 1
};
function l3(e) {
	if (e.curva !== "livre") return c3[e.curva];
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
function u3(e) {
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
var d3 = (e) => e.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[^a-z0-9]/g, ""), f3 = (e) => e.trim() ? e.trim().split(/\s+/) : [];
function p3(e, t, n, r, i) {
	if (!e.voz?.palavras.length || !t.length) return null;
	let a = e.voz.palavras.map((e) => d3(e.texto)), o = [], s = 0;
	n = [...n];
	for (let n of t.map(d3)) {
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
function m3(e, t, n, r) {
	let i, a = f3(t);
	if (!a.length && e.voz?.palavras.length) i = e.voz.palavras.flatMap((t) => f3(t.texto).map((n, r) => ({
		texto: n,
		t: e.voz.inicio + t.de + r * .05
	})));
	else {
		let t = a.length ? a : f3(e.fala), o = t.reduce((e, t) => e + t.length + 1, 0), s = Math.max(.3, (e.voz ? e.voz.inicio + e.voz.duracao : r - .3) - n), c = 0, l = t.map((e) => {
			let t = n + c / o * s;
			return c += e.length + 1, t;
		}), u = p3(e, t, l, n, .15) ?? l;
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
function h3(e, t) {
	let n = e.itens.filter((e) => e.inicio === null).indexOf(t), r = t.inicio ?? (e.transicao.tipo === "corte" ? .04 : e.transicao.duracao * .45) + Math.max(0, n) * .12, i = Math.max(r, t.fim ?? e.duracao), a = t.atraso / 1e3, o = t.modo === "letra" || t.modo === "gigante" ? a * .32 : 0, s = t.tipo === "texto" ? f3(t.texto) : [], c = r, l = s.map((e) => {
		let n = c;
		return t.modo !== "bloco" && (c += o ? Math.max(a, e.length * o) : a), n;
	});
	return t.inicio === null && t.modo !== "bloco" && (l = p3(e, s, l, r, a) ?? l), {
		t0: r,
		fim: i,
		palavras: s,
		t: l,
		passoLetra: o,
		grupos: t.tipo === "texto" && t.modo === "legenda" ? m3(e, t.texto, r, i) : []
	};
}
function g3(e) {
	let t = e.movimento.velocidade, n = e.movimento.atraso / 1e3, r = e.transicao.tipo === "corte", i = e.partes, a = e.texto.modo, o = .5 / t, s = a === "legenda" ? [] : f3(e.texto.linha), c = a === "legenda" ? [] : f3(e.texto.destaque), l = r ? .04 : e.transicao.duracao * .45, u = i.texto.inicio ?? l, d = a === "letra" || a === "maquina", f = s.join(" ").length + c.join(" ").length, p = a === "palavra" || a === "bloco" ? 0 : a === "maquina" ? Math.min(Math.max(.02, n * .55), e.duracao * .55 / Math.max(1, f)) : a === "letra" ? Math.min(n * .42, e.duracao * .5 / Math.max(1, f)) : n * .32, m = u, h = s.map((e, t) => {
		if (!d) return u + t * n;
		let r = m;
		return m += (e.length + 1) * p, r;
	});
	d || (m = u + s.length * n + (s.length ? .06 : 0));
	for (let e of c) h.push(m), m += d ? (e.length + 1) * p : Math.max(n, e.length * p);
	h = a === "bloco" ? h.map(() => u) : p3(e, [...s, ...c], h, u, n) ?? h;
	let ee = h.slice(0, s.length), g = h.slice(s.length), _ = (t) => i[t].fim ?? e.duracao;
	return {
		entrada: o,
		tForma: i.forma.inicio ?? (r ? -.16 : l * .4),
		tImagem: i.imagem.inicio ?? (r ? -.1 : l * .6 + .02),
		tEtiqueta: i.etiqueta.inicio ?? (r ? -.16 : l * .4),
		palavras: s,
		destaques: c,
		tPalavras: ee,
		tDestaques: g,
		passoLetra: p,
		fim: {
			forma: _("forma"),
			imagem: _("imagem"),
			texto: _("texto"),
			etiqueta: _("etiqueta")
		},
		grupos: a === "legenda" ? m3(e, "", u, _("texto")) : []
	};
}
function _3(e) {
	let t = [];
	for (let { cena: n, i: r, inicio: i } of u3(e).itens) {
		for (let e of n.sons) e.t < n.duracao && t.push({
			t: i + e.t,
			tipo: e.tipo,
			forca: e.volume,
			dur: .5
		});
		for (let e of n.itens) {
			if (e.oculto || e.som === "nenhum") continue;
			let r = h3(n, e), a = e.som === "auto" ? !n.sonsAuto || e.tipo === "forma" || r.grupos.length ? null : e.tipo === "imagem" ? "impacto" : "toque" : e.som;
			a && r.t0 < n.duracao && t.push({
				t: i + r.t0 + (a === "impacto" ? .1 : 0),
				tipo: a,
				forca: e.som === "auto" ? .55 : .9,
				dur: .5
			});
		}
		if (n.efeito === "sino" && t.push({
			t: i + (g3(n).tDestaques[0] ?? .2),
			tipo: "sino",
			forca: 1
		}), !n.sonsAuto) continue;
		let e = g3(n);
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
var e6 = (e, t) => {
	let n = parseInt(e.slice(1), 16), [r, i, a] = [
		n >> 16,
		n >> 8 & 255,
		n & 255
	].map((e) => e / 255), o = Math.max(r, i, a), s = Math.min(r, i, a), c = o - s, l = (o + s) / 2, u = c ? (o === r ? ((i - a) / c + 6) % 6 : o === i ? (a - r) / c + 2 : (r - i) / c + 4) * 60 : 20, d = (u + t) % 360;
	u = d > 64 && d < 152 ? (u + 318) % 360 : d;
	let f = Math.min(.76, Math.max(.6, c ? c / (1 - Math.abs(2 * l - 1)) : 0)), p = Math.min(.64, Math.max(.5, l)), m = f * Math.min(p, 1 - p), h = (e) => {
		let t = (e + u / 30) % 12;
		return Math.round(255 * (p - m * Math.max(-1, Math.min(t - 3, 9 - t, 1)))).toString(16).padStart(2, "0");
	};
	return `#${h(0)}${h(8)}${h(4)}`;
}, t6 = (e, t) => {
	let n = e3(t.estilo ?? e.estilo.animacao);
	return {
		e: n,
		principal: n.id === e.estilo.animacao,
		opcoes: n3(n.id, {
			...n.id === e.estilo.animacao ? e.estilo.opcoes : {},
			...t.opcoes
		})
	};
}, n6 = (e, t) => {
	let { e: n } = t6(e, t), r = e.estilo.desenho, i = n.desenhosRecomendados.includes("texto-formas");
	return i && n.id !== e.estilo.animacao && !t.imagem ? "texto-formas" : r === "texto-formas" && !i ? n.desenhoPadrao : r;
}, r6 = [
	"acenar",
	"falar",
	"apontar",
	"comemorar",
	"pensar",
	"pular"
], i6 = (e) => e.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[^a-z0-9 ]/g, "");
function a6(e, t) {
	let n = e.cenas[t], { principal: r, opcoes: i, e: a } = t6(e, n), o = n.imagem?.arquivo ?? e.cenas.find((e) => e.imagem)?.imagem?.arquivo ?? e.personagens[0]?.arquivo, s = +(i["quantidade-de-camadas"] ?? 5), c = [...new Set(e.cenas.slice(t).concat(e.cenas.slice(0, t)).flatMap((e) => e.imagem ? [e.imagem.arquivo] : []))];
	return {
		r: e,
		c: n,
		i: t,
		primeira: t === 0,
		ultima: t === e.cenas.length - 1 && t > 0,
		opcoes: i,
		desenho: n6(e, n),
		principal: r,
		duracao: n.duracao,
		fatias: !e.produto.camadas.length,
		camadas: e.produto.camadas.length ? e.produto.camadas : o ? Array.from({ length: s }, (e, t) => ({
			arquivo: o,
			nome: "",
			beneficio: "",
			numero: "",
			preco: "",
			largura: 1,
			recorte: {
				topo: (s - 1 - t) / s,
				base: t / s,
				esq: 0,
				dir: 0
			}
		})) : [],
		ditos: n.atores.length > 0,
		atores: n.atores.length ? n.atores.filter((t) => e.personagens.some((e) => e.id === t.id)) : (n.imagem && e.personagens.some((e) => e.arquivo === n.imagem.arquivo) ? [e.personagens.find((e) => e.arquivo === n.imagem.arquivo)] : []).concat(e.personagens).filter((e, t, n) => n.indexOf(e) === t).map((e, n) => ({
			id: e.id,
			acao: r6[(t + n * 2) % r6.length],
			pose: ""
		})),
		acabamento: (t) => {
			if (Object.assign(r ? e.estilo : n.acabamento, t), r) for (let e of Object.keys(t)) n.acabamento[e] = null;
		},
		dito: (e) => {
			let t = i6(e).split(" ").filter((e) => e.length > 2), r = n.voz?.palavras.find((e) => t.includes(i6(e.texto)));
			return r ? +(n.voz.inicio + r.de).toFixed(2) : null;
		},
		ids: (e) => n.itens.filter((t) => t.id.startsWith(`e-${e}-`)).map((e) => e.id),
		letras: n.texto.destaque.length,
		imagens: c,
		sorte: (n) => function(e) {
			let t = e >>> 0;
			return () => {
				t = t + 0x6d2b79f5 | 0;
				let e = Math.imul(t ^ t >>> 15, 1 | t);
				return (((e = e + Math.imul(e ^ e >>> 7, 61 | e) ^ e) ^ e >>> 14) >>> 0) / 4294967296;
			};
		}(e.semente * 17 + t * 389 + n * 53)(),
		cor: (t) => p8(e.paleta, t),
		contraste: s3,
		item: (e, t) => {
			let r = 1;
			for (; n.itens.some((t) => t.id === `e-${e}-${r}`);) r++;
			let i = e8.safeParse({
				...t,
				id: `e-${e}-${r}`
			});
			if (!i.success) throw Error(`Item do estilo inválido: ${i.error.message}`);
			n.itens.length < K.itens && n.itens.push(i.data);
		},
		limpar: (e) => {
			n.itens = n.itens.filter((t) => !t.id.startsWith(`e-${e}-`));
		}
	};
}
function o6(e) {
	let t = f4[e.estilo.ponto] ?? 12;
	for (let n of e.cenas) {
		let r = c4(n6(e, n));
		n.imagem && Object.assign(n.imagem, {
			tratamento: r.tratamento,
			ponto: t
		});
		for (let e of n.itens) e.tipo === "imagem" && e.id.startsWith("e-") && Object.assign(e, {
			tratamento: r.tratamento,
			ponto: t
		});
	}
}
var s6 = (e) => {
	for (; e.paleta.extras.length < 2;) e.paleta.extras.push(e6(e.paleta.destaque, e.paleta.extras.length ? 48 : 165));
}, c6 = ["cartoon-articulado", "animacao-classica"];
function l6(e) {
	!e.personagens.length && e.cenas.some((t) => c6.includes(t.estilo ?? e.estilo.animacao) || t.junto.includes("personagem")) && [...new Set(e.cenas.flatMap((e) => e.imagem ? [e.imagem.arquivo] : []))].slice(0, 8).forEach((t, n) => e.personagens.push(hb.parse({
		id: `p${n + 1}`,
		arquivo: t
	})));
}
function u6(e, t) {
	let n = e.cenas[t];
	n.itens = n.itens.filter((e) => !e.id.startsWith("e-")), Object.assign(n.texto, {
		modo: "padrao",
		realce: "nenhum",
		pulso: 1,
		balanco: 1,
		cor: "auto",
		corDestaque: "auto",
		sombra: 0,
		x: 60,
		largura: 960,
		tamanho: 1
	}), n.partes.imagem.oculto = !1, n.acabamento = {
		grao: null,
		sombra: null,
		bordas: null
	}, n.cadencia = "lisa", n.fantasma = "", n.textura = "nenhuma", Object.assign(n.iluminacao, {
		tipo: "nenhuma",
		forca: 1,
		x: 540,
		y: 1080,
		filtro: "nenhum"
	}), n.imagem && Object.assign(n.imagem, {
		cobrir: !1,
		veu: 0,
		contorno: 0,
		sombra: "auto",
		desfoque: 0,
		moldura: "nenhuma",
		rotacao: 0,
		recorte: {
			topo: 0,
			base: 0,
			esq: 0,
			dir: 0
		}
	});
	let { e: r } = t6(e, n), i = a6(e, t);
	r.base(i);
	for (let e of r.opcoes) r.regras[e.id](i, i.opcoes[e.id]);
	for (let e of n.junto) m0(i, e);
	e.estilo.combinacao && function(e) {
		let { c: t, r: n } = e, { inteiro: r, detalhes: i, efeito: a, camadas: o, nome: s } = n.produto, c = function(e) {
			let t = e.r.produto;
			if (!(t.camadas.length || t.inteiro)) return "sem";
			let n = e.c.contato;
			return n === "auto" ? e.primeira ? "sem" : e.i === 1 ? "chega" : e.ultima ? "ao-lado" : [
				...t.camadas.length > 1 ? ["abre"] : [],
				...t.detalhes.length ? ["detalhe"] : [],
				"em-cima"
			][(e.i - 2) % (1 + +(t.camadas.length > 1) + +!!t.detalhes.length)] : n === "abre" && t.camadas.length < 2 || n === "detalhe" && !t.detalhes.length ? "ao-lado" : n;
		}(e);
		t.forma.tipo = "nenhuma", t.textura = "nenhuma", t.fantasma = "", t.transicao = {
			tipo: "corte",
			duracao: .4
		}, t.particulas = c === "sem" ? "nenhuma" : a, e.limpar("efe"), e.limpar("vel");
		let l = !!t.cenario;
		l || (t.fundo = "destaque", t.textura = "raios");
		let u = l ? "papel" : o0(e, e.cor(t.fundo)), d = () => {
			l || f0(e, 1550, u === "papel" ? "tinta" : "papel");
		};
		if (Object.assign(t.texto, {
			cor: u,
			corDestaque: u,
			realce: "nenhum",
			sombra: +!!l
		}), c !== "sem") {
			let n = o.length, a = e.atores.length > 0, l = .44 + .136 * (n - 1), f = c === "em-cima" || c === "detalhe" || !a ? 540 : c === "abre" ? 510 : 745, p = {
				chega: 640,
				"ao-lado": 600,
				abre: 520,
				"em-cima": 540,
				detalhe: 900
			}[c], m = c === "abre" ? 400 : Math.min(p * .9, p / l);
			u0(e, {
				desfoque: {
					chega: 0,
					"ao-lado": 3,
					abre: 6,
					"em-cima": 4,
					detalhe: 18
				}[c],
				profundidade: .4
			}), d(), e.limpar("cam"), e.limpar("eti"), e.limpar("fio"), e.limpar("voa"), r && e.item("cam", {
				tipo: "imagem",
				nome: s || "Produto",
				arquivo: r,
				x: f,
				y: c === "detalhe" ? 1710 : n4,
				apoio: "base",
				escala: +(p * 1.06 / 940).toFixed(3),
				profundidade: 1,
				sombra: "chao",
				inicio: c === "chega" ? .15 : 0,
				entrada: c === "chega" ? {
					tipo: "deslizar",
					direcao: "cima",
					duracao: .5,
					curva: "back.out"
				} : { tipo: "nenhuma" },
				som: c === "chega" ? "impacto" : "nenhum",
				...c === "abre" ? {
					fim: .62,
					saida: {
						tipo: "sumir",
						duracao: .12
					}
				} : c === "detalhe" ? { caminho: {
					tipo: "abrir",
					escala: 1.07,
					inicio: 0,
					duracao: 3,
					curva: "cubic.out"
				} } : {}
			});
			let h = r ? c === "abre" : c !== "detalhe" || n > 0, ee = e.ids("cam")[0];
			if (h && n) {
				let i = t.itens.filter((e) => e.id === ee && r);
				if (c0(e, {
					cx: f,
					base: c === "detalhe" ? 1700 : n4,
					larg: m,
					abre: c === "abre" ? Math.max(120, Math.min(600, 850 - m * l)) : c === "em-cima" ? 110 : 0,
					mov: c === "abre" ? "desmontar" : c === "em-cima" ? "montar" : "parado",
					etiqueta: c === "abre" ? "nome" : "sem-etiqueta",
					lado: 1,
					quantas: n,
					foco: !1,
					em: .55,
					noChao: !0,
					entra: c === "chega" ? "cai" : "pronto",
					fechaEm: .5,
					tamanhoDaEtiqueta: Math.round(Math.max(26, Math.min(44, 266 / (.62 * Math.max(4, ...o.map((e) => e.nome.length))))))
				}), i.length) {
					for (let e of t.itens) e.id.startsWith("e-cam-") && (e.inicio = .5, e.entrada.tipo = "surgir", e.entrada.duracao = .12);
					i[0].id = "e-fun-9", t.itens.push(i[0]);
				}
			}
			let g = t.itens.find((t) => t.id === (r && c !== "abre" ? ee : e.ids("cam").at(-1)));
			if (c === "detalhe") {
				let n = i.filter((e) => e.id === t.camada), r = (n.length ? n : i).slice(0, 3), a = Math.max(.45, (e.duracao - 1.1) / r.length);
				r.forEach((t, n) => {
					let r = +(.4 + n * a).toFixed(2), i = {
						x: g.x,
						y: g.y,
						prende: g.id,
						prendeEm: "ponto",
						noPonto: t.ponto,
						inicio: r,
						profundidade: 1
					};
					e.item("fio", {
						...i,
						tipo: "forma",
						nome: "Marca",
						forma: "anel",
						largura: 64,
						altura: 64,
						cor: "papel",
						som: "nenhum",
						entrada: {
							tipo: "crescer",
							duracao: .3,
							curva: "back.out"
						},
						enfase: {
							tipo: "pulsar",
							intensidade: .7
						}
					}), e.item("eti", {
						...i,
						y: g.y + 78,
						tipo: "texto",
						nome: `Etiqueta ${t.texto}`,
						texto: t.texto,
						largura: 520,
						tamanho: 50,
						papel: "texto",
						modo: "bloco",
						fundo: "papel",
						cor: "tinta",
						som: "toque",
						entrada: {
							tipo: "crescer",
							duracao: .35,
							curva: "back.out"
						}
					});
				});
			}
			if (a && c !== "detalhe") {
				let n = {
					chega: 760,
					"ao-lado": 860,
					abre: 760,
					"em-cima": 460
				}[c], r = c === "em-cima" ? 1 : Math.min(2, e.atores.length), i = e.atores[0];
				l0(e, {
					chao: n4,
					altura: r > 1 ? n / .86 : n,
					quantos: r,
					exagero: 1.2,
					traco: 0,
					xs: c === "em-cima" ? [540] : r > 1 ? [270, 545] : [c === "abre" ? 195 : 285],
					entra: "surgir",
					acoes: [c === "abre" ? "apontar" : "comemorar"]
				});
				let a = t.itens.find((e) => e.id === "e-ator-1");
				a.entrada.tipo = "nenhuma", a.inicio = 0, c === "chega" && (a.acao = "parado", a.depois = {
					em: .62,
					pose: i.pose,
					acao: e.ditos ? i.acao : "susto"
				}), c === "em-cima" && (Object.assign(a, {
					y: g.y,
					prende: g.id,
					prendeEm: "ponto",
					noPonto: [.5, .1],
					inicio: .1,
					sombra: "chao"
				}), Object.assign(a.entrada, {
					tipo: "deslizar",
					direcao: "cima",
					duracao: .45,
					intensidade: .6,
					curva: "cubic.out"
				}));
			} else e.limpar("ator");
			for (let e of t.itens) c === "abre" && /^e-(eti|fio)-/.test(e.id) && (e.cor = u);
			t.camera = {
				tipo: {
					chega: "deslocar",
					"ao-lado": "aproximar",
					abre: "aproximar",
					"em-cima": "afastar",
					detalhe: "orbita"
				}[c],
				intensidade: .7,
				vida: .6,
				espalhar: 1.2
			}, p0(e);
			let _ = ["e-ator-1", "texto"];
			t.ordem = [...t.ordem.filter((e) => !_.includes(e)), ..._.filter((t) => t === "texto" || e.ids("ator").length)], c === "detalhe" && (t.ordem = [
				...t.ordem.filter((e) => !/^e-(fio|eti)-/.test(e)),
				...e.ids("fio"),
				...e.ids("eti")
			]);
		} else l || (d(), p0(e));
		for (let e of t.itens) e.tipo === "imagem" && !e.cobrir && e.id.startsWith("e-") && (e.ambiente = .55);
	}(i);
}
function d6(e, t, n, r) {
	let i = e3(t);
	return e.estilo.animacao = i.id, e.estilo.desenho = s4(n ?? i.desenhoPadrao), e.estilo.opcoes = n3(i.id, r), e.estilo.bordas = "rasgado", e.estilo.sombra = 1, e.audio.musica = i.trilha, s6(e), e.estilo.desenho === "texto-formas" && !i.desenhosRecomendados.includes("texto-formas") && (e.estilo.desenho = i.desenhoPadrao), l6(e), e.cenas.forEach((t, n) => u6(e, n)), o6(e), e;
}
function f6(e, t) {
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map();
	if (e.cenas.forEach((i, a) => {
		let o = t.cenas?.[i.id];
		if (!o) return;
		let s = t6(e, i).e.id, c = JSON.stringify(i.junto);
		if (o.estilo !== void 0) {
			let n = o.estilo && e3(o.estilo).id;
			i.estilo = n && n !== (t.animacao ?? e.estilo.animacao) ? n : null;
		}
		o.junto && (i.junto = o.junto.filter((e) => G.junto.includes(e))), t6(e, i).e.id !== s && (i.opcoes = {}, n.add(a)), JSON.stringify(i.junto) !== c && n.add(a), Object.keys(o.opcoes).length && r.set(a, o.opcoes);
	}), t.ponto && (e.estilo.ponto = t.ponto), t.animacao && e3(t.animacao).id !== e.estilo.animacao) return r.forEach((t, n) => Object.assign(e.cenas[n].opcoes, t)), d6(e, t.animacao, t.desenho, {
		...t3(t.animacao),
		...t.opcoes
	});
	let i = e3(e.estilo.animacao), a = e.cenas.map((t) => t6(e, t).opcoes);
	if (t.desenho) {
		let n = s4(t.desenho);
		(n !== "texto-formas" || i.desenhosRecomendados.includes(n)) && (e.estilo.desenho = n);
	}
	return e.estilo.opcoes = n3(i.id, {
		...e.estilo.opcoes,
		...t.opcoes
	}), r.forEach((t, n) => Object.assign(e.cenas[n].opcoes, t)), s6(e), l6(e), e.cenas.forEach((r, i) => {
		let { e: o, opcoes: s } = t6(e, r), c = o.opcoes.filter((e) => a[i][e.id] !== s[e.id]);
		if (n.has(i) || c.length && (r.junto.length || e.estilo.combinacao)) {
			u6(e, i);
			return;
		}
		let l = a6(e, i);
		t.desenho && (o.aoDesenhar?.(l), o.id === "tipografia-animada" && o.regras.fundo(l, s.fundo));
		for (let e of c) o.regras[e.id](l, s[e.id]);
		c.some((e) => ["visual", "composicao"].includes(e.id)) && o.regras.bordas?.(l, s.bordas);
	}), o6(e), e;
}
var p6 = (e) => JSON.stringify(e, (e, t) => e === "opcoes" || e === "junto" ? void 0 : t);
function m6(e, t, n = p6(f6(structuredClone(e), {}))) {
	return p6(f6(structuredClone(e), t)) !== n;
}
// src/nucleo/receita.ts
var G = {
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
		"tremor",
		"sobrevoo",
		"orbita"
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
	formaItem: /* @__PURE__ */ "circulo.quadrado.arco.raios.linha.seta.estrela.triangulo.anel.balao.circulo-mao.seta-mao.estrela-mao.raios-mao.xis-mao.coracao-mao.espiral.ziguezague.rabisco.papel.nuvem.sol.morro.arvore.predio.casa.explosao.linhas-velocidade.gota".split("."),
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
		"brilhos",
		"poeira",
		"respingos",
		"neve"
	],
	sombra: [
		"auto",
		"nenhuma",
		"solta",
		"chao"
	],
	moldura: [
		"nenhuma",
		"foto",
		"quadro"
	],
	cadencia: [
		"lisa",
		"dois",
		"tres"
	],
	iluminacao: [
		"nenhuma",
		"estudio",
		"galeria",
		"janela",
		"noite",
		"vela",
		"entardecer"
	],
	filtro: [
		"nenhum",
		"quente",
		"frio",
		"sepia",
		"antigo"
	],
	caminho: [
		"nenhum",
		"abrir",
		"fechar",
		"abrir-fechar",
		"girar",
		"girar-abrir",
		"aberto",
		"passar"
	],
	acao: [
		"nenhuma",
		"parado",
		"falar",
		"acenar",
		"apontar",
		"andar",
		"correr",
		"pular",
		"comemorar",
		"pensar",
		"negar",
		"susto",
		"triste"
	],
	junto: [
		"personagem",
		"produto",
		"cenario",
		"quadro-a-quadro"
	],
	prendeEm: [
		"corpo",
		"maoE",
		"maoD",
		"ponto"
	],
	fala: [
		"auto",
		"sempre",
		"nunca"
	],
	modoQuadros: [
		"ciclo",
		"vai-e-volta",
		"uma-vez"
	],
	efeito: ["nenhum", "sino"],
	contato: t4,
	estilo: h4.map((e) => e.id),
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
		"bricolage-grotesque+dm-mono",
		"titan-one+familjen-grotesk",
		"chango+familjen-grotesk",
		"gorditas+familjen-grotesk",
		"oleo-script+familjen-grotesk",
		"limelight+familjen-grotesk",
		"gochi-hand+familjen-grotesk",
		"unbounded+rethink-sans",
		"fredoka+nunito",
		"bangers+nunito",
		"bebas-neue+manrope",
		"archivo-black+archivo",
		"space-grotesk+space-mono",
		"manrope+manrope",
		"caveat-brush+nunito",
		"pacifico+nunito",
		"playfair-display+manrope",
		"bodoni-moda+manrope"
	]
}, h6 = {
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
	itemLargura: [4, 2e3],
	recorte: [0, .9],
	profundidade: [0, 1.5],
	vozInicio: [0, 5],
	musicaInicio: [0, 600],
	camVida: [0, 2],
	ambiente: [0, 1],
	espalhar: [0, 2],
	forcaLuz: [0, 1.5],
	desfoque: [0, 60],
	caminhoD: [-1600, 1600],
	caminhoEscala: [.1, 4],
	exagero: [0, 2],
	traco: [0, 2],
	quadros: [1, 8],
	porSegundo: [2, 24],
	pilha: [0, 1],
	sombraTexto: [0, 1],
	pulso: [0, 3],
	balanco: [0, 2],
	veu: [0, 1],
	luz: [0, 2],
	sombra: [0, 2],
	volume: [0, 1.2],
	bpm: [90, 150],
	grao: [0, 1]
}, K = {
	linha: 48,
	destaque: 36,
	etiqueta: 34,
	fantasma: 14,
	item: 240,
	itens: 40,
	extras: 3
}, g6 = [
	{
		id: "9:16",
		nome: "Vertical 9:16",
		largura: 1080,
		altura: 1920
	},
	{
		id: "4:5",
		nome: "Retrato 4:5",
		largura: 1080,
		altura: 1350
	},
	{
		id: "1:1",
		nome: "Quadrado 1:1",
		largura: 1080,
		altura: 1080
	},
	{
		id: "16:9",
		nome: "Horizontal 16:9",
		largura: 1920,
		altura: 1080
	}
], _6 = (e) => g6.find((t) => t.id === e) ?? g6[0], eb = {
	topo: 297,
	base: 422,
	lados: 49
}, q = (e) => R(G[e]), J = (e) => P().min(h6[e][0]).max(h6[e][1]), tb = M().regex(/^#[0-9a-fA-F]{6}$/), nb = [
	"papel",
	"tinta",
	"destaque",
	"extra1",
	"extra2",
	"extra3"
], rb = h_([R(nb), tb]), ib = h_([z("auto"), rb]), Y = M().min(1).refine((e) => !/^([/\\]|[a-z]+:)/i.test(e) && !e.split(/[/\\]/).includes(".."), "O caminho precisa ficar dentro da pasta do vídeo"), ab = e1([
	P().min(0).max(1),
	P().min(-2).max(3),
	P().min(0).max(1),
	P().min(-2).max(3)
]), ob = (e, t) => L({
	tipo: q(e).default(t),
	direcao: q("direcao").default("auto"),
	duracao: J("movDuracao").default(e === "saida" ? .35 : .5),
	intensidade: J("intensidade").default(1),
	curva: q("curva").default("expo.out"),
	bezier: ab.default([
		.2,
		.8,
		.2,
		1
	])
}), sb = L({
	tipo: q("enfase").default("nenhuma"),
	intensidade: J("intensidade").default(1),
	velocidade: J("velocidade").default(1)
}), cb = L({
	topo: J("recorte").default(0),
	base: J("recorte").default(0),
	esq: J("recorte").default(0),
	dir: J("recorte").default(0)
}), lb = h_([q("fontes"), Y]).nullable().default(null), ub = {
	inicio: J("tempo").nullable().default(null),
	fim: J("tempo").nullable().default(null)
}, db = e1([P().min(0).max(1), P().min(0).max(1)]), fb = {
	cabeca: [.5, .06],
	pescoco: [.5, .36],
	ombroE: [.36, .44],
	maoE: [.12, .6],
	ombroD: [.64, .44],
	maoD: [.88, .6],
	quadrilE: [.42, .68],
	peE: [.38, .97],
	quadrilD: [.58, .68],
	peD: [.62, .97]
}, pb = L(Object.fromEntries(Object.entries(fb).map(([e, t]) => [e, db.default([...t])]))).prefault({}), mb = L({
	colunas: P().int().min(1).max(8).default(1),
	linhas: P().int().min(1).max(8).default(1),
	porSegundo: J("porSegundo").default(8),
	modo: q("modoQuadros").default("ciclo")
}), hb = L({
	id: M().regex(/^[a-z0-9-]{1,20}$/),
	nome: M().max(40).default(""),
	arquivo: Y,
	pontos: pb,
	olhoE: db.nullable().default(null),
	olhoD: db.nullable().default(null),
	olho: P().min(.01).max(.2).default(.045),
	boca: db.nullable().default(null),
	bocaTam: P().min(.02).max(.3).default(.07),
	quadros: mb.prefault({}),
	poses: I(L({
		id: M().regex(/^[a-z0-9-]{1,20}$/),
		arquivo: Y,
		pontos: pb,
		olhoE: db.nullable().default(null),
		olhoD: db.nullable().default(null),
		boca: db.nullable().default(null)
	})).max(8).default([])
}), gb = L({
	id: M().regex(/^[a-z0-9-]{1,20}$/),
	texto: M().min(1).max(28),
	ponto: db
}), _b = L({
	id: M().regex(/^[a-z0-9-]{1,20}$/),
	arquivo: Y,
	nome: M().max(28).default(""),
	beneficio: M().max(40).default(""),
	numero: M().max(14).default(""),
	preco: M().max(14).default(""),
	largura: P().min(.2).max(1.4).default(1),
	recorte: cb.prefault({})
}), e8 = L({
	id: M().regex(/^[a-z0-9-]{1,24}$/).refine((e) => ![
		"texto",
		"imagem",
		"forma",
		"etiqueta",
		"linha",
		"destaque"
	].includes(e), "Nome reservado"),
	tipo: q("tipoItem"),
	nome: M().max(40).default(""),
	x: J("itemX").default(540),
	y: J("itemY").default(960),
	escala: J("itemEscala").default(1),
	rotacao: J("rotacao").default(0),
	opacidade: J("opacidade").default(1),
	profundidade: J("profundidade").default(.12),
	oculto: F().default(!1),
	travado: F().default(!1),
	cor: ib.default("auto"),
	largura: J("itemLargura").default(800),
	altura: J("itemLargura").default(400),
	texto: M().max(K.item).default(""),
	modo: q("modoItem").default("palavra"),
	papel: q("papelFonte").default("titulo"),
	fonte: lb,
	tamanho: J("itemTamanho").default(110),
	alinhar: q("alinhar").default("centro"),
	fundo: h_([R(["auto", "nenhum"]), rb]).default("auto"),
	atraso: J("atraso").default(80),
	arquivo: Y.nullable().default(null),
	tratamento: q("tratamento").default("foto-grao"),
	ponto: J("ponto").default(12),
	contorno: J("contorno").default(0),
	fundoVerde: J("fundoVerde").default(.6),
	recorte: cb.prefault({}),
	cobrir: F().default(!1),
	sombra: q("sombra").default("auto"),
	desfoque: J("desfoque").default(0),
	moldura: q("moldura").default("nenhuma"),
	espelhar: F().default(!1),
	apoio: R(["centro", "base"]).default("centro"),
	prende: M().max(24).default(""),
	prendeEm: q("prendeEm").default("corpo"),
	noPonto: db.default([.5, .5]),
	pilha: J("pilha").default(0),
	ambiente: J("ambiente").default(0),
	personagem: M().max(20).default(""),
	pose: M().max(20).default(""),
	depois: L({
		em: J("tempo").nullable().default(null),
		pose: M().max(20).default(""),
		acao: q("acao").default("parado")
	}).prefault({}),
	foco: L({
		de: J("tempo").nullable().default(null),
		ate: J("tempo").nullable().default(null)
	}).prefault({}),
	acao: q("acao").default("nenhuma"),
	exagero: J("exagero").default(1),
	ritmo: J("velocidade").default(1),
	traco: J("traco").default(0),
	fala: q("fala").default("auto"),
	quadros: mb.prefault({}),
	caminho: L({
		tipo: q("caminho").default("nenhum"),
		dx: J("caminhoD").default(0),
		dy: J("caminhoD").default(0),
		rotacao: J("rotacao").default(0),
		escala: J("caminhoEscala").default(1),
		inicio: J("tempo").default(.3),
		duracao: J("movDuracao").default(.9),
		curva: q("curva").default("back.out")
	}).prefault({}),
	forma: q("formaItem").default("circulo"),
	...ub,
	entrada: ob("entrada", "subir-desfoque").prefault({}),
	enfase: sb.prefault({}),
	saida: ob("saida", "nenhuma").prefault({}),
	som: h_([R(["auto", "nenhum"]), q("som")]).default("auto")
}).refine((e) => e.tipo !== "imagem" || !!e.arquivo, {
	message: "Item de imagem sem arquivo",
	path: ["arquivo"]
}), t8 = L({
	opacidade: J("opacidade").default(1),
	rotacao: J("rotacao").default(0),
	...ub,
	oculto: F().default(!1),
	travado: F().default(!1),
	enfase: sb.prefault({}),
	saida: ob("saida", "nenhuma").prefault({})
}), n8 = [
	"forma",
	"imagem",
	"texto",
	"etiqueta"
], r8 = L({
	id: M().regex(/^[a-z0-9-]{1,24}$/),
	tipo: q("som"),
	t: J("tempo"),
	volume: J("volume").default(1)
}), i8 = L({
	texto: M(),
	de: P().min(0),
	ate: P().min(0)
}), a8 = L({
	id: M().regex(/^[a-z0-9-]{1,24}$/),
	duracao: J("duracao"),
	fundo: rb,
	etiqueta: M().max(K.etiqueta),
	fantasma: M().max(K.fantasma),
	texto: L({
		linha: M().max(K.linha),
		destaque: M().max(K.destaque),
		x: J("textoX"),
		y: J("textoY"),
		tamanho: J("textoTamanho"),
		alturaMax: P().min(200).max(1300),
		largura: J("textoLargura").default(960),
		modo: q("modoTexto").default("padrao"),
		fonte: lb,
		cor: ib.default("auto"),
		corDestaque: ib.default("auto"),
		realce: q("realce").default("nenhum"),
		sombra: J("sombraTexto").default(0),
		pulso: J("pulso").default(1),
		balanco: J("balanco").default(1)
	}),
	imagem: L({
		arquivo: Y,
		x: J("imagemX"),
		y: J("imagemY"),
		escala: J("imagemEscala"),
		rotacao: J("rotacao"),
		tratamento: q("tratamento"),
		ponto: J("ponto"),
		contorno: J("contorno"),
		fundoVerde: J("fundoVerde"),
		recorte: cb.prefault({}),
		cobrir: F().default(!1),
		veu: J("veu").default(0),
		sombra: q("sombra").default("auto"),
		desfoque: J("desfoque").default(0),
		moldura: q("moldura").default("nenhuma")
	}).nullable(),
	forma: L({
		tipo: q("forma"),
		cor: rb,
		tamanho: J("formaTamanho"),
		dx: J("formaD"),
		dy: J("formaD")
	}),
	particulas: q("particulas"),
	textura: q("textura").default("nenhuma"),
	luz: J("luz").default(0),
	movimento: L({
		entrada: q("entrada"),
		intensidade: J("intensidade"),
		velocidade: J("velocidade"),
		atraso: J("atraso"),
		curva: q("curva"),
		direcao: q("direcao").default("auto"),
		bezier: ab.default([
			.2,
			.8,
			.2,
			1
		])
	}),
	camera: L({
		tipo: q("camera"),
		intensidade: J("cameraIntensidade"),
		vida: J("camVida").default(0),
		espalhar: J("espalhar").default(1)
	}),
	iluminacao: L({
		tipo: q("iluminacao").default("nenhuma"),
		forca: J("forcaLuz").default(1),
		x: J("itemX").default(540),
		y: J("itemY").default(1080),
		filtro: q("filtro").default("nenhum")
	}).prefault({}),
	cadencia: q("cadencia").default("lisa"),
	estilo: i0((e) => e ? _4(String(e)) : null, q("estilo").nullable()).default(null),
	opcoes: n1(M(), M()).default({}),
	junto: I(q("junto")).default([]),
	acabamento: L({
		grao: J("grao").nullable().default(null),
		sombra: J("sombra").nullable().default(null),
		bordas: q("bordas").nullable().default(null)
	}).prefault({}),
	cenario: Y.nullable().default(null),
	atores: I(L({
		id: M(),
		acao: q("acao").default("parado"),
		pose: M().default(""),
		depois: L({
			em: J("tempo").nullable().default(null),
			pose: M().default(""),
			acao: q("acao").default("parado")
		}).optional()
	})).max(4).default([]),
	camada: M().default(""),
	contato: q("contato").default("auto"),
	transicao: L({
		tipo: q("transicao"),
		duracao: J("transicaoDuracao")
	}),
	efeito: q("efeito"),
	itens: I(e8).max(K.itens).default([]).refine((e) => new Set(e.map((e) => e.id)).size === e.length, "Há itens com o mesmo id"),
	partes: L({
		texto: t8.prefault({}),
		imagem: t8.prefault({}),
		forma: t8.prefault({}),
		etiqueta: t8.prefault({})
	}).prefault({}),
	ordem: I(M()).default([]),
	sons: I(r8).max(60).default([]),
	sonsAuto: F().default(!0),
	fala: M().default(""),
	quem: M().default("narrador"),
	voz: L({
		arquivo: Y,
		duracao: P().positive(),
		inicio: P().min(0).max(5),
		palavras: I(i8)
	}).nullable().default(null)
}), o8 = L({
	tipo: R(e4.map((e) => e.id)),
	produto: M().max(400).default(""),
	fotos: I(Y).max(8).default([])
}), s8 = L({
	versao: z(2),
	titulo: M(),
	semente: P().int(),
	formato: L({
		tipo: z("9:16"),
		largura: z(1080),
		altura: z(1920),
		fps: P().int().min(24).max(60)
	}),
	estilo: L({
		animacao: i0((e) => typeof e == "string" ? _4(e) : e, q("estilo")),
		grao: J("grao"),
		desenho: M().transform(s4).default("foto-pb-grao"),
		base: M().default("foto-realista"),
		ponto: q("tamanhoPonto").default("medio"),
		opcoes: n1(M(), M()).default({}),
		bordas: q("bordas").default("rasgado"),
		sombra: J("sombra").default(1),
		combinacao: o8.nullable().default(null)
	}),
	paleta: L({
		papel: tb,
		tinta: tb,
		destaque: tb,
		extras: I(tb).max(K.extras).default([])
	}),
	fontes: q("fontes"),
	fontesProprias: L({
		titulo: Y.nullable().default(null),
		texto: Y.nullable().default(null)
	}).prefault({}),
	audio: L({
		musica: q("trilha"),
		arquivo: Y.nullable().default(null),
		arquivoInicio: J("musicaInicio").default(0),
		bpm: J("bpm"),
		trilha: J("volume"),
		efeitos: J("volume"),
		voz: J("volume")
	}),
	personagens: I(hb).max(8).default([]),
	produto: L({
		nome: M().max(40).default(""),
		inteiro: Y.nullable().default(null),
		detalhes: I(gb).max(6).default([]),
		efeito: q("particulas").default("nenhuma"),
		camadas: I(_b).max(8).default([])
	}).prefault({}),
	cenas: I(a8).min(1).max(120).refine((e) => new Set(e.map((e) => e.id)).size === e.length, "Há cenas com o mesmo id")
}), c8 = L({
	versao: z(1).default(1),
	valores: n1(M(), u_()).default({}),
	cenas: I(L({
		id: M(),
		copiaDe: M().optional(),
		nova: F().optional()
	})).optional(),
	conhecidas: I(M()).optional(),
	itens: n1(M(), L({
		novos: I(u_()).default([]),
		removidos: I(M()).default([])
	})).optional()
}), l8 = () => ({
	versao: 1,
	valores: {}
}), u8 = (e, t = {}) => a8.parse({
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
		intensidade: 1,
		vida: 0,
		espalhar: 1
	},
	transicao: {
		tipo: "corte",
		duracao: .4
	},
	efeito: "nenhum",
	...t
}), d8 = (e) => e8.parse({
	profundidade: e.tipo === "imagem" ? 1 : e.tipo === "forma" ? .65 : .12,
	...e.tipo === "forma" ? {
		largura: 400,
		altura: 400,
		entrada: { tipo: "crescer" }
	} : {},
	...e
});
function f8(e) {
	let t = [
		...n8.slice(0, 2),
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
var p8 = (e, t) => t.startsWith("#") ? t : t.startsWith("extra") ? e.extras[t.slice(5) - 1] ?? e.destaque : e[t] ?? e.destaque, m8 = (e, t) => Array.isArray(e) ? e.find((e) => e.id === t) : e?.[t];
function h8(e, t) {
	return t.split(".").reduce(m8, e);
}
function g8(e, t) {
	let n = s8.safeParse(e), r = structuredClone(n.success ? n.data : e);
	if (!t) return r;
	if (t.cenas?.length) {
		let e = new Map(r.cenas.map((e) => [e.id, e])), n = [], i = /* @__PURE__ */ new Set();
		for (let { id: r, copiaDe: a, nova: o } of t.cenas) {
			if (o && !e.has(r) && !i.has(r) && /^[a-z0-9-]{1,24}$/.test(r)) {
				n.push(u8(r)), i.add(r);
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
	let i = t.valores ?? {}, a = (e) => typeof i[e] == "string" ? i[e] : void 0, o = Object.fromEntries(Object.entries(i).flatMap(([e, t]) => e.startsWith("estilo.opcoes.") && typeof t == "string" ? [[e.slice(14), t]] : [])), s = {};
	for (let [e, t] of Object.entries(i)) {
		let n = /^cenas\.([^.]+)\.(estilo|junto|opcoes\.(.+))$/.exec(e);
		if (!n) continue;
		let r = s[n[1]] ??= { opcoes: {} };
		n[2] === "estilo" ? r.estilo = typeof t == "string" ? t : null : n[2] === "junto" ? Array.isArray(t) && (r.junto = t.map(String)) : typeof t == "string" && (r.opcoes[n[3]] = t);
	}
	let c = a("estilo.animacao"), l = a("estilo.desenho"), u = a("estilo.ponto");
	(c || l || u || Object.keys(o).length || Object.keys(s).length) && f6(r, {
		animacao: c,
		desenho: l,
		ponto: u,
		opcoes: o,
		cenas: s
	});
	for (let [e, n] of Object.entries(t.itens ?? {})) {
		let t = r.cenas.find((t) => t.id === e);
		if (!t) continue;
		let i = new Set(n.removidos ?? []);
		t.itens = t.itens.filter((e) => !i.has(e.id));
		for (let e of n.novos ?? []) {
			let n = e8.safeParse(e);
			n.success && t.itens.length < K.itens && !t.itens.some((e) => e.id === n.data.id) && t.itens.push(n.data);
		}
	}
	let d = /* @__PURE__ */ new Map();
	for (let [e, t] of Object.entries(i)) {
		if (/^estilo\.(animacao|desenho|ponto|opcoes)|^cenas\.[^.]+\.(estilo|junto|opcoes)(\.|$)/.test(e)) continue;
		let n = e.split("."), i = n.pop(), a = n.reduce(m8, r);
		a && (!Array.isArray(a) || typeof t == "number" && /^[01]$/.test(i)) && i !== "id" && Object.hasOwn(a, i) && (d.set(e, {
			alvo: a,
			fim: i,
			valor: a[i]
		}), a[i] = t);
	}
	let f = s8.safeParse(r);
	if (f.success) return f.data;
	for (let e of f.error.issues) {
		let t = e.path.map((t, n) => e.path[n - 1] === "cenas" && typeof t == "number" ? r.cenas[t].id : e.path[n - 1] === "itens" && typeof t == "number" ? r.cenas[e.path[1]].itens[t].id : e.path[n - 1] === "personagens" && typeof t == "number" ? r.personagens[t].id : String(t)).join(".");
		for (let [e, n] of d) (t === e || t.startsWith(e + ".") || e.startsWith(t + ".")) && (n.alvo[n.fim] = n.valor);
	}
	return s8.parse(r);
}
// src/nucleo/controles.ts
var _8 = {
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
	sobrevoo: "Sobrevoo",
	orbita: "Dar a volta",
	poeira: "Poeira no ar",
	respingos: "Respingos",
	neve: "Neve",
	solta: "Solta no ar",
	chao: "No chão",
	foto: "Foto impressa",
	quadro: "Quadro",
	lisa: "Liso",
	dois: "Desenho animado, 12 por segundo",
	tres: "Quadro a quadro, 8 por segundo",
	estudio: "Estúdio",
	galeria: "Foco de galeria",
	janela: "Janela",
	noite: "Noite",
	vela: "Luz de vela",
	entardecer: "Fim de tarde",
	quente: "Quente",
	frio: "Frio",
	sepia: "Sépia",
	antigo: "Filme antigo",
	abrir: "Abrir",
	fechar: "Fechar",
	"abrir-fechar": "Abrir e fechar",
	"girar-abrir": "Abrir girando",
	aberto: "Ficar aberto",
	passar: "Atravessar",
	parado: "Parado, respirando",
	falar: "Falar",
	acenar: "Acenar",
	apontar: "Apontar",
	andar: "Andar",
	correr: "Correr",
	pular: "Pular",
	comemorar: "Comemorar",
	pensar: "Pensar",
	negar: "Negar",
	susto: "Levar um susto",
	triste: "Ficar triste",
	sempre: "Sempre",
	nunca: "Nunca",
	ciclo: "Repetir",
	"vai-e-volta": "Vai e volta",
	"uma-vez": "Uma vez",
	corpo: "Corpo",
	maoE: "Mão esquerda",
	maoD: "Mão direita",
	nuvem: "Nuvem",
	sol: "Sol",
	morro: "Morro",
	arvore: "Árvore",
	predio: "Prédio",
	casa: "Casa",
	explosao: "Explosão",
	"linhas-velocidade": "Linhas de velocidade",
	personagem: "Personagem animado",
	produto: "Produto em camadas",
	cenario: "Cenário com profundidade",
	"quadro-a-quadro": "Quadro a quadro",
	"produto-camadas": "Produto em camadas",
	"documentario-25d": "Documentário 2.5D",
	"cartoon-articulado": "Cartoon articulado",
	"animacao-classica": "Animação clássica",
	massinha: "Massinha",
	"cartoon-anos-40": "Cartoon anos 40",
	"desenho-tv-anos-60": "Desenho de TV anos 60",
	"ilustracao-vintage": "Ilustração vintage",
	"retro-anos-30": "Retrô anos 30",
	"explicativo-bonequinhos": "Explicativo com bonequinhos",
	"flat-motion": "Flat motion",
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
	...Object.fromEntries(Object.entries(r3).map(([e, t]) => [e, t.nome]))
}, X = (e) => ({
	tipo: "opcoes",
	ops: G[e],
	nomes: _8
}), Z = (e, t, n = "") => ({
	tipo: "faixa",
	lim: h6[e],
	passo: t,
	un: n
}), ex = (e, t = {}, n = []) => ({
	tipo: "opcoes",
	ops: [...n, ...G[e]],
	nomes: {
		..._8,
		...t
	}
}), tx = {
	esquerda: "Esquerda",
	centro: "Centro",
	direita: "Direita"
}, nx = {
	cima: "Para cima",
	baixo: "Para baixo",
	esquerda: "Para a esquerda",
	direita: "Para a direita"
}, Q = [
	"texto",
	"imagem",
	"forma"
], rx = {
	tipo: "tempo",
	lim: h6.tempo,
	passo: .05,
	un: "s"
}, ix = [
	"halftone",
	"risografia",
	"gravura",
	"rabisco",
	"papel-camadas"
], $ = (e) => !!e.imagem, ax = (e) => e.forma.tipo !== "nenhuma", ox = (e) => !!(e.imagem || e.texto.linha.trim() || e.texto.destaque.trim()), sx = (e) => [
	"estudio",
	"galeria",
	"vela",
	"janela"
].includes(e.iluminacao.tipo), cx = (e) => !!e.personagem || e.acao !== "nenhuma", lx = (e, t) => {
	let n = t?.personagens.find((t) => t.id === e.personagem);
	return e.quadros.colunas * e.quadros.linhas > 1 || !!n && n.quadros.colunas * n.quadros.linhas > 1;
}, ux = (e) => !["nenhum"].includes(e.caminho.tipo), dx = [
	{
		id: "linha",
		grupo: "Texto",
		rotulo: "Frase",
		campo: "texto.linha",
		tipo: "texto",
		max: K.linha,
		soCena: !0
	},
	{
		id: "destaque",
		grupo: "Texto",
		rotulo: "Palavra em destaque",
		campo: "texto.destaque",
		tipo: "texto",
		max: K.destaque,
		soCena: !0
	},
	{
		id: "etiqueta",
		grupo: "Texto",
		rotulo: "Etiqueta do topo",
		campo: "etiqueta",
		tipo: "texto",
		max: K.etiqueta,
		soCena: !0
	},
	{
		id: "fantasma",
		grupo: "Texto",
		rotulo: "Palavra gigante ao fundo",
		campo: "fantasma",
		tipo: "texto",
		max: K.fantasma,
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
		visivel: (e, t) => (e.estilo ?? t?.estilo.animacao) !== "colagem-grafica" && !!e.texto.destaque.trim() && e.texto.modo !== "legenda"
	},
	{
		id: "sombraTexto",
		grupo: "Texto",
		rotulo: "Sombra da letra",
		campo: "texto.sombra",
		...Z("sombraTexto", .05),
		visivel: (e, t) => (e.estilo ?? t?.estilo.animacao) !== "colagem-grafica"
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
		visivel: ox
	},
	{
		id: "direcao",
		grupo: "Movimento",
		rotulo: "De onde vem",
		campo: "movimento.direcao",
		...X("direcao"),
		rever: "entrada",
		visivel: (e) => ox(e) && [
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
		visivel: (e) => ox(e) || ax(e)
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
		visivel: ox
	},
	{
		id: "velocidade",
		grupo: "Movimento",
		rotulo: "Velocidade",
		campo: "movimento.velocidade",
		...Z("velocidade", .05, "×"),
		rever: "entrada",
		visivel: ox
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
		visivel: (e, t) => (e.estilo ?? t?.estilo.animacao) === "tipografia-animada" && !!e.texto.destaque.trim()
	},
	{
		id: "balanco",
		grupo: "Movimento",
		rotulo: "Balanço da letra",
		campo: "texto.balanco",
		...Z("balanco", .1, "×"),
		rever: "cena",
		visivel: (e, t) => (e.estilo ?? t?.estilo.animacao) === "tipografia-animada" && !!e.texto.destaque.trim()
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
		id: "cameraVida",
		grupo: "Câmera e transição",
		rotulo: "Câmera viva",
		campo: "camera.vida",
		...Z("camVida", .05, "×"),
		rever: "cena"
	},
	{
		id: "espalhar",
		grupo: "Câmera e transição",
		rotulo: "Profundidade entre os planos",
		campo: "camera.espalhar",
		...Z("espalhar", .05, "×"),
		rever: "cena",
		visivel: (e) => e.camera.tipo !== "nenhuma" || e.camera.vida > 0
	},
	{
		id: "cadencia",
		grupo: "Movimento",
		rotulo: "Movimento das figuras",
		campo: "cadencia",
		...X("cadencia"),
		rever: "cena",
		visivel: (e) => $(e) || e.itens.length > 0
	},
	{
		id: "luzTipo",
		grupo: "Luz da cena",
		rotulo: "Luz",
		campo: "iluminacao.tipo",
		...X("iluminacao")
	},
	{
		id: "luzForca",
		grupo: "Luz da cena",
		rotulo: "Força da luz",
		campo: "iluminacao.forca",
		...Z("forcaLuz", .05),
		visivel: (e) => e.iluminacao.tipo !== "nenhuma"
	},
	{
		id: "luzX",
		grupo: "Luz da cena",
		rotulo: "Centro da luz na horizontal",
		campo: "iluminacao.x",
		...Z("itemX", 10, "px"),
		visivel: sx
	},
	{
		id: "luzY",
		grupo: "Luz da cena",
		rotulo: "Centro da luz na vertical",
		campo: "iluminacao.y",
		...Z("itemY", 10, "px"),
		visivel: sx
	},
	{
		id: "filtro",
		grupo: "Luz da cena",
		rotulo: "Cor da luz",
		campo: "iluminacao.filtro",
		...X("filtro")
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
		visivel: (e) => ix.includes(e.imagem?.tratamento ?? "")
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
		id: "imgSombra",
		grupo: "Imagem",
		rotulo: "Sombra",
		campo: "imagem.sombra",
		...X("sombra"),
		visivel: (e) => !!e.imagem && !e.imagem.cobrir
	},
	{
		id: "imgDesfoque",
		grupo: "Imagem",
		rotulo: "Desfoque",
		campo: "imagem.desfoque",
		...Z("desfoque", 1, "px"),
		visivel: $
	},
	{
		id: "imgMoldura",
		grupo: "Imagem",
		rotulo: "Moldura",
		campo: "imagem.moldura",
		...X("moldura"),
		visivel: $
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
		visivel: ax
	},
	{
		id: "formaTam",
		grupo: "Fundo e formas",
		rotulo: "Tamanho da forma",
		campo: "forma.tamanho",
		...Z("formaTamanho", 10, "px"),
		visivel: ax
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
], fx = (e, t) => [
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
		...rx,
		rever: "cena"
	},
	{
		id: "fim",
		grupo: "Tempo",
		rotulo: "Termina em",
		campo: "fim",
		...rx,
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
		...ex("direcao", nx),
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
], px = (e) => [{
	id: "rotacao",
	grupo: "Aparência",
	rotulo: "Rotação",
	campo: "rotacao",
	...Z("rotacao", 1, "°")
}, ...fx("Saída", "Ênfase")].filter((t) => e !== "imagem" || t.id !== "rotacao").map((t) => ({
	...t,
	id: `${e}-${t.id}`,
	campo: `partes.${e}.${t.campo}`,
	visivel: "visivel" in t && t.visivel ? (n) => t.visivel(n.partes[e]) : void 0
})), mx = [
	{
		id: "conteudo",
		tipos: ["texto"],
		grupo: "Texto",
		rotulo: "Texto",
		campo: "texto",
		tipo: "texto",
		max: K.item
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
		...ex("alinhar", tx)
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
		visivel: (e) => ix.includes(e.tratamento)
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
	{
		id: "cobrir",
		tipos: ["imagem"],
		grupo: "Imagem",
		rotulo: "Cobrir a tela inteira",
		campo: "cobrir",
		tipo: "liga"
	},
	{
		id: "sombra",
		tipos: ["imagem"],
		grupo: "Imagem",
		rotulo: "Sombra",
		campo: "sombra",
		...X("sombra"),
		visivel: (e) => !e.cobrir
	},
	{
		id: "desfoque",
		tipos: ["imagem"],
		grupo: "Imagem",
		rotulo: "Desfoque",
		campo: "desfoque",
		...Z("desfoque", 1, "px"),
		visivel: (e) => !cx(e)
	},
	{
		id: "moldura",
		tipos: ["imagem"],
		grupo: "Imagem",
		rotulo: "Moldura",
		campo: "moldura",
		...X("moldura"),
		visivel: (e) => !cx(e)
	},
	{
		id: "espelhar",
		tipos: ["imagem"],
		grupo: "Imagem",
		rotulo: "Virar para o outro lado",
		campo: "espelhar",
		tipo: "liga"
	},
	{
		id: "acao",
		tipos: ["imagem"],
		grupo: "Personagem",
		rotulo: "O que faz",
		campo: "acao",
		...X("acao"),
		rever: "cena",
		visivel: (e, t, n) => !lx(e, n)
	},
	{
		id: "exagero",
		tipos: ["imagem"],
		grupo: "Personagem",
		rotulo: "Exagero",
		campo: "exagero",
		...Z("exagero", .05, "×"),
		rever: "cena",
		visivel: (e, t, n) => cx(e) && !lx(e, n)
	},
	{
		id: "ritmo",
		tipos: ["imagem"],
		grupo: "Personagem",
		rotulo: "Velocidade do gesto",
		campo: "ritmo",
		...Z("velocidade", .05, "×"),
		rever: "cena",
		visivel: cx
	},
	{
		id: "traco",
		tipos: ["imagem"],
		grupo: "Personagem",
		rotulo: "Traço vivo",
		campo: "traco",
		...Z("traco", .1),
		rever: "cena",
		visivel: cx
	},
	{
		id: "fala",
		tipos: ["imagem"],
		grupo: "Personagem",
		rotulo: "Mexer a boca",
		campo: "fala",
		...X("fala"),
		rever: "cena",
		visivel: (e, t, n) => !!n?.personagens.find((t) => t.id === e.personagem)?.boca
	},
	{
		id: "trocaEm",
		tipos: ["imagem"],
		grupo: "Personagem",
		rotulo: "Trocar o gesto em",
		campo: "depois.em",
		...rx,
		rever: "cena",
		visivel: cx
	},
	{
		id: "trocaAcao",
		tipos: ["imagem"],
		grupo: "Personagem",
		rotulo: "Depois da troca",
		campo: "depois.acao",
		...X("acao"),
		rever: "cena",
		visivel: (e) => cx(e) && e.depois.em !== null
	},
	{
		id: "juntas",
		tipos: ["imagem"],
		grupo: "Personagem",
		rotulo: "Juntas, olhos e boca",
		campo: "personagem",
		tipo: "juntas",
		visivel: (e, t, n) => !!e.personagem && !lx(e, n)
	},
	{
		id: "caminho",
		tipos: Q,
		grupo: "Caminho",
		rotulo: "Caminho",
		campo: "caminho.tipo",
		...X("caminho"),
		rever: "cena"
	},
	{
		id: "caminhoX",
		tipos: Q,
		grupo: "Caminho",
		rotulo: "Distância na horizontal",
		campo: "caminho.dx",
		...Z("caminhoD", 10, "px"),
		rever: "cena",
		visivel: ux
	},
	{
		id: "caminhoY",
		tipos: Q,
		grupo: "Caminho",
		rotulo: "Distância na vertical",
		campo: "caminho.dy",
		...Z("caminhoD", 10, "px"),
		rever: "cena",
		visivel: ux
	},
	{
		id: "caminhoGiro",
		tipos: Q,
		grupo: "Caminho",
		rotulo: "Giro no caminho",
		campo: "caminho.rotacao",
		...Z("rotacao", 1, "°"),
		rever: "cena",
		visivel: ux
	},
	{
		id: "caminhoEscala",
		tipos: Q,
		grupo: "Caminho",
		rotulo: "Escala no fim",
		campo: "caminho.escala",
		...Z("caminhoEscala", .05, "×"),
		rever: "cena",
		visivel: ux
	},
	{
		id: "caminhoInicio",
		tipos: Q,
		grupo: "Caminho",
		rotulo: "Sai em",
		campo: "caminho.inicio",
		...rx,
		rever: "cena",
		visivel: (e) => ux(e) && !["aberto", "passar"].includes(e.caminho.tipo)
	},
	{
		id: "caminhoDur",
		tipos: Q,
		grupo: "Caminho",
		rotulo: "Duração do caminho",
		campo: "caminho.duracao",
		...Z("movDuracao", .05, "s"),
		rever: "cena",
		visivel: (e) => ux(e) && !["aberto", "passar"].includes(e.caminho.tipo)
	},
	{
		id: "caminhoCurva",
		tipos: Q,
		grupo: "Caminho",
		rotulo: "Curva do caminho",
		campo: "caminho.curva",
		...X("curva"),
		rever: "cena",
		visivel: (e) => ux(e) && !["aberto", "passar"].includes(e.caminho.tipo)
	},
	{
		id: "pilha",
		tipos: ["imagem"],
		grupo: "Posição",
		rotulo: "Encaixe na pilha",
		campo: "pilha",
		...Z("pilha", .02),
		visivel: (e) => e.pilha > 0
	},
	{
		id: "prendeEm",
		tipos: Q,
		grupo: "Posição",
		rotulo: "Preso em que parte",
		campo: "prendeEm",
		...X("prendeEm"),
		visivel: (e, t) => !!t?.itens.find((t) => t.id === e.prende)?.personagem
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
		visivel: (e, t) => !t || t.camera.tipo !== "nenhuma" || t.camera.vida > 0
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
	...fx("Saída", "Ênfase").map((e) => ({
		...e,
		tipos: Q
	})),
	{
		id: "som",
		tipos: Q,
		grupo: "Som",
		rotulo: "Som na entrada",
		campo: "som",
		...ex("som", {
			papel: "Papel",
			nenhum: "Sem som"
		}, ["auto", "nenhum"]),
		rever: "cena"
	}
], hx = [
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
gx = M().regex(/^#[0-9a-fA-F]{6}$/), _x = (e) => R(e), e5 = L({
	versao: z(1).default(1),
	id: M().default(""),
	titulo: M(),
	tema: M(),
	roteiroProprio: M().optional(),
	objetivo: R([
		"vender",
		"ensinar",
		"divulgar",
		"contar"
	]).default("divulgar"),
	estilo: i0((e) => typeof e == "string" ? _4(e) : e, _x(G.estilo)),
	desenho: M().transform(s4).refine((e) => e === "texto-formas" || i4.some((t) => t.id === e), "Desenho desconhecido"),
	opcoes: n1(M(), M()).default({}),
	opcoesDesenho: n1(M(), M()).default({}),
	estiloTexto: R([
		"palavra",
		"bloco",
		"gigante",
		"legenda"
	]).optional(),
	paleta: L({
		papel: gx,
		tinta: gx,
		destaque: gx
	}),
	fontes: _x(G.fontes),
	formato: z("9:16").default("9:16"),
	duracaoMedia: P().min(5).max(180).default(30),
	imagens: R(["automatico", "manual"]).default("manual"),
	voz: L({
		modo: R([
			"elevenlabs",
			"gravacao",
			"sem"
		]),
		quem: I(L({
			id: M(),
			nome: M(),
			voz: M().optional()
		})).default([])
	}).default({
		modo: "sem",
		quem: []
	}),
	marca: L({
		arroba: M().optional(),
		chamada: M().optional()
	}).default({}),
	criadoEm: M().optional(),
	combinacao: o8.nullable().optional()
}), t5 = L({
	versao: z(1).default(1),
	revisao: P().int().default(1),
	titulo: M().default(""),
	cenas: I(L({
		id: M().regex(/^[a-z0-9-]{1,24}$/),
		fala: M().default(""),
		quem: M().default("narrador"),
		linha: M().max(K.linha).default(""),
		destaque: M().max(K.destaque).default(""),
		etiqueta: M().max(K.etiqueta).optional(),
		estilo: i0((e) => typeof e == "string" && e ? _4(e) : null, _x(G.estilo).nullable()).default(null),
		opcoes: n1(M(), M()).default({}),
		junto: I(_x(G.junto)).default([]),
		cenario: M().nullable().default(null),
		atores: I(L({
			quem: M(),
			acao: _x(G.acao).default("parado"),
			pose: M().default(""),
			depois: L({
				em: P().min(0).max(20),
				pose: M().default(""),
				acao: _x(G.acao).default("parado")
			}).optional()
		})).max(4).default([]),
		camada: M().default(""),
		contato: _x(G.contato).default("auto"),
		imagem: M().nullable().default(null),
		movimento: M().default(""),
		duracaoPrevista: P().optional()
	})).min(1),
	personagens: I(L({
		id: M().regex(/^[a-z0-9-]{1,20}$/),
		nome: M().max(40),
		descricao: M().default(""),
		poses: I(L({
			id: M().regex(/^[a-z0-9-]{1,20}$/),
			descricao: M()
		})).max(8).default([]),
		folha: L({
			colunas: P().int().min(1).max(8),
			linhas: P().int().min(1).max(8),
			porSegundo: P().min(2).max(24).default(8),
			descricao: M().default("")
		}).optional()
	})).max(8).default([]),
	produto: L({
		nome: M().max(40).default(""),
		inteiro: M().default(""),
		detalhes: I(gb).max(6).default([]),
		efeito: _x(G.particulas).default("nenhuma"),
		camadas: I(L({
			id: M().regex(/^[a-z0-9-]{1,20}$/),
			nome: M().max(28),
			descricao: M().default(""),
			beneficio: M().max(40).default(""),
			numero: M().max(14).default(""),
			preco: M().max(14).default(""),
			largura: P().min(.2).max(1.4).default(1)
		})).max(8).default([])
	}).optional()
});
function n5(e) {
	let t = new Set(e.cenas.map((e) => e.id));
	return [
		...e.personagens.flatMap((e) => [{
			id: `ator-${e.id}`,
			cena: null,
			tipo: e.folha ? "folha" : "personagem",
			nome: e.nome,
			descricao: e.folha?.descricao || e.descricao
		}, ...e.poses.map((t) => ({
			id: `ator-${e.id}-${t.id}`,
			cena: null,
			tipo: "pose",
			nome: `${e.nome}: ${t.id}`,
			descricao: t.descricao
		}))]),
		...e.produto?.inteiro ? [{
			id: "produto",
			cena: null,
			tipo: "camada",
			nome: e.produto.nome || "Produto",
			descricao: e.produto.inteiro
		}] : [],
		...(e.produto?.camadas ?? []).map((e) => ({
			id: `produto-${e.id}`,
			cena: null,
			tipo: "camada",
			nome: e.nome,
			descricao: e.descricao || e.nome
		})),
		...e.cenas.flatMap((e) => [...e.imagem ? [{
			id: e.id,
			cena: e.id,
			tipo: "cena",
			nome: `Cena ${e.id}`,
			descricao: e.imagem
		}] : [], ...e.cenario && !t.has(e.cenario) ? [{
			id: `${e.id}-fundo`,
			cena: e.id,
			tipo: "cenario",
			nome: "Cenário",
			descricao: e.cenario
		}] : []])
	];
}
var r5 = L({
	arquivo: M(),
	duracao: P().positive(),
	texto: M().default(""),
	exato: F().default(!1),
	palavras: I(i8).default([])
}), i5 = (e) => e.trim() ? e.trim().split(/\s+/).length : 0, a5 = (e, t) => .3 * (i5(e) + i5(t)) + .5, o5 = (e) => e.trim() ? e.trim().length / 14 + .25 : 0, s5 = {
	titulo: "Prévia",
	tema: "",
	estilo: "poster-editorial",
	desenho: "foto-grao",
	fontes: Object.keys(r3)[0],
	paleta: {
		papel: "#ece6d8",
		tinta: "#14110f",
		destaque: "#e8431f"
	},
	voz: { modo: "elevenlabs" }
};
function c5(e, t) {
	if (e?.motor === "cenas") {
		let t = e.cenas;
		return {
			segundos: +t.reduce((e, t) => e + t.duracaoPrevista, 0).toFixed(2),
			cenas: t.length,
			imagens: 0,
			caracteres: t.reduce((e, t) => e + (t.fala ?? "").length, 0),
			porCena: Object.fromEntries(t.map((e) => [e.id, e.duracaoPrevista]))
		};
	}
	let n = t5.parse(e), r = e5.safeParse(t), i = l5({
		pedido: r.success ? r.data : s5,
		roteiro: n
	});
	return {
		segundos: +u3(i).total.toFixed(2),
		cenas: n.cenas.length,
		imagens: n5(n).length,
		caracteres: n.cenas.reduce((e, t) => e + t.fala.length, 0),
		porCena: Object.fromEntries(i.cenas.map((e) => [e.id, e.duracao]))
	};
}
function l5(e) {
	let t = e5.parse(e.pedido), n = t5.parse(e.roteiro), r = t.combinacao ?? null, i = n.cenas.find((e) => e.cenario)?.id, a = e3(t.estilo), o = n.cenas.length - 1, s = t.desenho === "texto-formas" && !a.desenhosRecomendados.includes("texto-formas") ? a.desenhoPadrao : t.desenho, c = [...t.id || t.titulo].reduce((e, t) => Math.imul(e, 31) + t.charCodeAt(0) | 0, 7) >>> 8, l = (t) => (e.imagens ?? []).find((e) => e.replace(/^imagens\//, "").replace(/\.\w+$/, "") === t), u = (e) => {
		let t = n.cenas.find((t) => t.id === e);
		return t?.cenario ? t.cenario !== e && n.cenas.some((e) => e.id === t.cenario) ? u(t.cenario) : l(`${e}-fundo`) ?? `imagens/${e}-fundo.png` : null;
	}, d = (e) => l(e) ?? `imagens/${e}.png`, f = n.personagens.map((t) => {
		let n = e.personagens?.[t.id] ?? {};
		return {
			...n,
			id: t.id,
			nome: t.nome,
			arquivo: d(`ator-${t.id}`),
			...t.folha ? { quadros: {
				colunas: t.folha.colunas,
				linhas: t.folha.linhas,
				porSegundo: t.folha.porSegundo
			} } : {},
			poses: t.poses.map((e) => ({
				...n.poses?.[e.id] ?? {},
				id: e.id,
				arquivo: d(`ator-${t.id}-${e.id}`)
			}))
		};
	}), p = {
		nome: n.produto?.nome ?? "",
		inteiro: n.produto?.inteiro ? d("produto") : null,
		detalhes: n.produto?.detalhes ?? [],
		efeito: n.produto?.efeito ?? "nenhuma",
		camadas: (n.produto?.camadas ?? []).map(({ descricao: e, ...t }) => ({
			...t,
			arquivo: d(`produto-${t.id}`)
		}))
	}, m = s8.parse({
		versao: 2,
		titulo: n.titulo || t.titulo,
		semente: c,
		formato: {
			tipo: "9:16",
			largura: 1080,
			altura: 1920,
			fps: 30
		},
		estilo: {
			animacao: a.id,
			grao: .4,
			combinacao: r,
			desenho: s,
			base: l4(s),
			ponto: t.opcoesDesenho.ponto ?? "medio"
		},
		paleta: {
			...t.paleta,
			extras: []
		},
		fontes: t.fontes,
		personagens: f,
		produto: p,
		audio: {
			musica: a.trilha,
			bpm: 120,
			trilha: .9,
			efeitos: .6,
			voz: 1
		},
		cenas: n.cenas.map((n, a) => {
			let s = l(n.id) ?? (n.imagem ? `imagens/${n.id}.png` : null), c = e.vozes?.[n.id] ? r5.parse(e.vozes[n.id]) : null;
			return u8(n.id, {
				opcoes: n.opcoes,
				junto: n.junto.filter((e) => e !== "personagem" && e !== "produto"),
				contato: n.contato,
				cenario: u(n.id) ?? (r && i ? u(i) : null),
				camada: n.camada,
				atores: n.atores.map((e) => ({
					id: e.quem,
					acao: e.acao,
					pose: e.pose,
					...e.depois ? { depois: e.depois } : {}
				})),
				etiqueta: (a === o && o > 0 && t.marca.arroba ? t.marca.arroba : n.etiqueta ?? "").slice(0, K.etiqueta),
				texto: {
					linha: n.linha,
					destaque: n.destaque,
					x: 60,
					y: 374,
					tamanho: 1,
					alturaMax: 480
				},
				imagem: s ? {
					arquivo: s,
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
				voz: c ? {
					arquivo: c.arquivo,
					duracao: c.duracao,
					inicio: .1,
					palavras: c.palavras
				} : null
			});
		})
	});
	if (d6(m, a.id, s, t.opcoes), t.estiloTexto && t.estiloTexto !== "palavra") for (let e of m.cenas) e.texto.modo = t.estiloTexto;
	let h = m.cenas;
	for (let e of h) e.voz && e.transicao.tipo !== "corte" && (e.voz.inicio = +(e.transicao.duracao * .55).toFixed(2));
	let ee = h.some((e) => e.voz) || t.voz.modo !== "sem", g = h.map((e) => {
		let t = g3({
			...e,
			voz: null
		}), n = (t.tDestaques[0] ?? t.tPalavras[0] ?? 0) + a5(e.texto.linha, e.texto.destaque), r = e.contato === "abre" ? 1.95 + .42 * p.camadas.length : e.contato === "detalhe" ? 1.6 + .6 * Math.min(3, p.detalhes.length) : 0;
		return Math.max(1.5, n, r, e.voz ? e.voz.inicio + e.voz.duracao + .3 : 0, !e.voz && e.fala && ee ? (e.transicao.tipo === "corte" ? .1 : e.transicao.duracao * .55) + o5(e.fala) + .3 : 0);
	}), _ = g.reduce((e, t) => e + t, 0), te = ee ? 1 : Math.min(1.8, Math.max(1, t.duracaoMedia / _)), v = ee ? .1 : .5;
	if (h.forEach((e, t) => {
		e.duracao = +Math.min(h6.duracao[1], Math.max(h6.duracao[0], Math.ceil(g[t] * te / v - .35) * v)).toFixed(2), e.duracao < g[t] && (e.duracao = +(e.duracao + v).toFixed(2));
	}), o > 0 && h[o].duracao < 2.5 && (h[o].duracao = 2.5), d6(m, a.id, s, t.opcoes), t.estiloTexto && t.estiloTexto !== "palavra") for (let e of m.cenas) e.texto.modo = t.estiloTexto;
	return m.audio.trilha = ee ? .8 : .95, m.audio.efeitos = ee ? .5 : .7, s8.parse(m);
}
function u5(e) {
	let t = s8.safeParse(e);
	if (!t.success) return t.error.issues.map((e) => ({
		grave: !0,
		problema: `${e.path.join(".")}: ${e.message}`
	}));
	let n = t.data, r = [], i = (e) => e.toFixed(1).replace(".", ",");
	s3(n.paleta.papel, n.paleta.tinta) < 4.5 && r.push({
		grave: !1,
		problema: `Contraste baixo entre papel e tinta: ${i(s3(n.paleta.papel, n.paleta.tinta))}:1. O mínimo indicado é 4,5:1.`
	}), n.cenas.forEach((e) => {
		let t = g3({
			...e,
			voz: null
		}), a = a5(e.texto.linha, e.texto.destaque) - (e.duracao - (t.tDestaques[0] ?? t.tPalavras[0] ?? 0));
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
			let n = h3(e, t), a = .3 * i5(t.texto) + .5 - (n.fim - n.t0);
			a > .1 && r.push({
				grave: !1,
				cena: e.id,
				problema: `Tempo curto para ler "${t.texto.slice(0, 24)}": faltam cerca de ${i(a)} s.`
			});
		}
		e.texto.y < eb.topo && r.push({
			grave: !1,
			cena: e.id,
			problema: "O texto sai da área segura do topo."
		});
	});
	let a = new Set(n.cenas.slice(1).map((e) => e.transicao.tipo));
	return a.size > 5 && r.push({
		grave: !1,
		problema: `São ${a.size} tipos de transição. O indicado é de 3 a 5.`
	}), u3(n).total > 180 && r.push({
		grave: !1,
		problema: "O vídeo passa de 3 minutos."
	}), r;
}
function d5(e) {
	let t = s8.parse(e), n = [], [r] = t.cenas, i = t.cenas.map((e, t) => ({
		c: e,
		n: t + 1,
		entrada: e.movimento.entrada,
		camera: e.camera.tipo,
		corte: e.transicao.tipo,
		quadro: [e.imagem && !e.partes.imagem.oculto ? [
			e.imagem.x,
			e.imagem.y,
			e.imagem.escala * 100
		].map((e) => Math.round(e / 40)) : 0, ...e.itens.filter((e) => e.tipo === "imagem" && !e.oculto && !e.cobrir).slice(0, 3).map((e) => [
			e.x,
			e.y,
			e.escala * 100
		].map((e) => Math.round(e / 40)))].join(),
		acao: e.itens.find((e) => e.personagem)?.acao ?? ""
	}));
	!r.itens.some((e) => !e.oculto && (e.inicio ?? 0) < .8 && (e.entrada.tipo !== "nenhuma" || e.caminho.tipo !== "nenhum" || !["nenhuma", "parado"].includes(e.acao))) && r.movimento.entrada === "nenhuma" && r.camera.tipo === "nenhuma" && n.push({
		grave: !1,
		cena: r.id,
		problema: "Gancho: nada se move no primeiro segundo."
	}), t.cenas.some((e) => e.voz || e.fala) && !r.fala && !r.voz && n.push({
		grave: !1,
		cena: r.id,
		problema: "Gancho: o vídeo tem narração, mas a primeira cena está sem fala."
	}), r.voz && r.voz.inicio > .4 && n.push({
		grave: !1,
		cena: r.id,
		problema: `Gancho: a fala só começa em ${r.voz.inicio.toFixed(1).replace(".", ",")} s.`
	}), r.sonsAuto || r.efeito.replace("nenhum", "") || r.sons.length || n.push({
		grave: !1,
		cena: r.id,
		problema: "Gancho: a primeira cena está sem som de entrada."
	}), r.duracao > 4.5 && n.push({
		grave: !1,
		cena: r.id,
		problema: "Gancho: a primeira cena passa de 4,5 s. Corte antes."
	});
	for (let [e, t] of [
		["entrada", "entrada do texto"],
		["camera", "movimento de câmera"],
		["corte", "transição"],
		["acao", "ação do personagem"]
	]) for (let r = 2; r < i.length; r++) if (i[r][e] && i[r][e] !== "nenhuma" && (e !== "corte" || i[r][e] !== "corte") && i[r][e] === i[r - 1][e] && i[r][e] === i[r - 2][e]) {
		n.push({
			grave: !1,
			cena: i[r].c.id,
			problema: `Repetição: a mesma ${t.replace("movimento de câmera", "câmera")} nas cenas ${r - 1}, ${r} e ${r + 1}.`
		});
		break;
	}
	let a = /* @__PURE__ */ new Map();
	for (let e of i) {
		let t = [
			e.entrada,
			e.camera,
			e.quadro,
			e.acao,
			e.c.texto.modo,
			e.c.fundo,
			Math.round(e.c.texto.y / 60)
		].join("|"), r = a.get(t);
		r ? n.push({
			grave: !1,
			cena: e.c.id,
			problema: `Repetição: a cena ${e.n} tem o mesmo movimento e a mesma composição da cena ${r}.`
		}) : a.set(t, e.n);
	}
	return n;
}
// src/nucleo/modelos.ts
var f5 = [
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
function p5(e, t, n) {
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
		s.add(t), a.push(d8({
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
// src/nucleo/cenas.ts
var m5 = M().regex(/^#[0-9a-f]{6}$/i, "use cor no formato #rrggbb"), h5 = M().regex(/^[a-z][a-z0-9-]{0,30}$/, "use letras minúsculas, números e hífen"), g5 = M().min(1).refine((e) => !/^([/\\]|[a-z]+:)/i.test(e) && !e.split(/[/\\]/).includes(".."), "O caminho precisa ficar dentro da pasta do vídeo"), _5 = P().min(0).max(2), e7 = P().min(0).max(60), t7 = G.som, n7 = [...G.trilha, "sem"], r7 = (e) => new Set(e.map((e) => e.id)).size === e.length, i7 = L({
	id: h5,
	texto: M().max(200),
	em: e7.default(0),
	ate: e7.nullable().default(null),
	cor: M().max(24).nullable().default(null),
	tamanho: P().min(.4).max(2).default(1),
	comVoz: F().default(!1)
}), a7 = L({
	id: h5,
	tipo: R(t7).nullable().default(null),
	arquivo: g5.nullable().default(null),
	nome: M().max(60).default(""),
	em: e7,
	volume: _5.default(1),
	ate: e7.nullable().default(null)
}).refine((e) => !!e.tipo != !!e.arquivo, "informe tipo ou arquivo, só um"), o7 = L({
	id: h5,
	nome: M().max(60).default(""),
	duracao: P().min(.2).max(60),
	fala: M().max(1200).default(""),
	quem: M().default("narrador"),
	voz: L({
		arquivo: g5,
		duracao: P().positive(),
		inicio: P().min(0).max(5),
		palavras: I(i8)
	}).nullable().default(null),
	trilha: _5.default(1),
	textos: I(i7).max(20).default([]).refine(r7, "há textos com o mesmo id"),
	sons: I(a7).max(60).default([]).refine(r7, "há sons com o mesmo id"),
	desfoque: I(e1([
		e7,
		e7,
		P().int().min(2).max(32)
	])).max(20).default([])
}), s7 = L({
	versao: z(3),
	motor: z("cenas"),
	titulo: M(),
	semente: P().int().default(1),
	formato: L({
		tipo: R(g6.map((e) => e.id)),
		largura: P().int(),
		altura: P().int(),
		fps: P().int().min(24).max(60)
	}).refine((e) => _6(e.tipo).largura === e.largura && _6(e.tipo).altura === e.altura, "largura e altura não são as do formato").default({
		tipo: "9:16",
		largura: 1080,
		altura: 1920,
		fps: 30
	}),
	cores: L({
		papel: m5,
		tinta: m5,
		destaque: m5
	}).catchall(m5),
	fontes: R(Object.keys(r3)),
	fontesProprias: L({
		titulo: g5.nullable().default(null),
		texto: g5.nullable().default(null)
	}).prefault({}),
	audio: L({
		musica: R(n7).default("sem"),
		arquivo: g5.nullable().default(null),
		arquivoInicio: P().min(0).max(600).default(0),
		bpm: P().min(60).max(180).default(100),
		trilha: _5.default(.5),
		efeitos: _5.default(.8),
		voz: _5.default(1)
	}).prefault({}),
	cenas: I(o7).min(1).max(120).refine(r7, "há cenas com o mesmo id")
}), c7 = (e) => e?.versao === 3 && e?.motor === "cenas";
function l7(e) {
	let t = 0, n = e.cenas.map((n) => {
		let r = Math.round(t * e.formato.fps) / e.formato.fps;
		return t += n.duracao, {
			cena: n,
			inicio: r,
			fim: Math.round(t * e.formato.fps) / e.formato.fps
		};
	}), r = n.at(-1).fim;
	return {
		itens: n,
		total: r,
		quadros: Math.round(r * e.formato.fps)
	};
}
var u7 = (e, t) => Array.isArray(e) ? e.find((e) => e.id === t) : e?.[t], d7 = (e, t) => t.split(".").reduce(u7, e), f7 = /^(cores\.\w+|fontes|fontesProprias\.(titulo|texto)|audio\.\w+|formato\.fps|cenas\.[^.]+\.(duracao|trilha|voz(\.inicio)?|textos\.[^.]+\.(texto|em|ate|cor|tamanho|comVoz)|sons(\.[^.]+\.(em|volume|tipo|arquivo|ate))?))$/;
function p7(e, t) {
	let n = s7.safeParse(e), r = structuredClone(n.success ? n.data : e);
	for (let [e, n] of Object.entries(t?.valores ?? {}).sort(([e], [t]) => e.split(".").length - t.split(".").length)) {
		if (!f7.test(e)) continue;
		let t = structuredClone(r), i = e.split("."), a = i.pop(), o = i.reduce(u7, t);
		if (!o || !Object.hasOwn(o, a)) continue;
		o[a] = n;
		let s = s7.safeParse(t);
		s.success && (r = s.data);
	}
	return r;
}
var m7 = (e) => [...new Set([
	e.audio.arquivo,
	e.fontesProprias.titulo,
	e.fontesProprias.texto,
	...e.cenas.flatMap((e) => [e.voz?.arquivo, ...e.sons.map((e) => e.arquivo)])
].filter((e) => !!e))];
function h7(e, t) {
	let n = [], r = (e, t, r = !1) => n.push({
		cena: e,
		problema: t,
		grave: r
	});
	for (let t of e.cenas) {
		for (let e of t.textos) {
			let n = Math.min(e.ate ?? t.duracao, t.duracao), i = e.texto.trim().split(/\s+/).filter(Boolean).length;
			e.em >= t.duracao ? r(t.id, `o texto ${e.id} começa depois do fim da cena`, !0) : i && n - e.em < .2 * i + .3 && r(t.id, `o texto ${e.id} fica ${(n - e.em).toFixed(1)} s na tela, pouco para ${i} palavras`);
		}
		t.voz && t.voz.inicio + t.voz.duracao > t.duracao + .35 && r(t.id, "a fala passa do fim da cena", !0);
		for (let e of t.sons) e.em > t.duracao && r(t.id, `o som ${e.id} começa depois do fim da cena`);
	}
	if (t === null && r(void 0, "falta cenas.js, o arquivo com o desenho das cenas", !0), t) {
		let n = (e) => t.includes(`'${e}'`) || t.includes(`"${e}"`) || t.includes("`" + e + "`");
		for (let i of e.cenas) {
			RegExp(`\\bcena\\(\\s*['"\`]${i.id}['"\`]`).test(t) || r(i.id, "não há cena(" + JSON.stringify(i.id) + ", …) em cenas.js", !0);
			for (let e of i.textos) n(e.id) || r(i.id, `o texto ${e.id} não é desenhado em cenas.js`, !0);
		}
		/\bMath\.random\b|\bDate\b|\bperformance\b/.test(t) && r(void 0, "cenas.js usa sorteio ou relógio. Use sorte(n) e lt: o mesmo instante precisa dar a mesma imagem", !0);
		let i = t.match(/(?:setTimeout|setInterval|requestAnimationFrame|fetch|importScripts|XMLHttpRequest|WebSocket)\b/);
		i && r(void 0, `cenas.js usa ${i[0]}, que não existe no palco`, !0);
	}
	let i = e.cenas.map((e) => e.duracao);
	return e.cenas.length > 3 && Math.max(...i) - Math.min(...i) < .6 && r(void 0, "todas as cenas têm quase a mesma duração. Alterne planos longos e curtos"), e.cenas.some((e) => e.sons.length) || r(void 0, "nenhuma cena tem som. Ponha um som no exato momento de cada ação"), n;
}
function g7({ pedido: e, roteiro: t, vozes: n }) {
	let r = e?.voz?.modo === "sem", i = e?.paletaLivre && t.cores || (e?.cores ?? e?.paleta ?? {}), a = e?.fontesLivres && t.fontes || e?.fontes, o = (e, t) => /^#[0-9a-f]{6}$/i.test(e ?? "") ? e : t, s = t.cenas.map((e) => {
		let t = r ? null : n?.[e.id], i = t && t.texto === e.fala.trim() ? {
			arquivo: t.arquivo,
			duracao: t.duracao,
			inicio: .1,
			palavras: t.palavras ?? []
		} : null, a = [e.linha, e.destaque].filter(Boolean).join(" ").trim(), o = +Math.max(e.duracaoPrevista ?? 2.5, i ? i.duracao + .4 : 0).toFixed(2);
		return {
			id: e.id,
			nome: (e.movimento ?? "").slice(0, 60),
			duracao: o,
			fala: e.fala ?? "",
			quem: e.quem ?? "narrador",
			voz: i,
			textos: [...a ? [{
				id: `${e.id}-frase`,
				texto: a,
				em: .15,
				comVoz: !!i
			}] : [], ...e.etiqueta ? [{
				id: `${e.id}-etiqueta`,
				texto: e.etiqueta,
				em: .3
			}] : []]
		};
	}), c = _6(e?.formato), l = s7.parse({
		versao: 3,
		motor: "cenas",
		formato: {
			tipo: c.id,
			largura: c.largura,
			altura: c.altura,
			fps: 30
		},
		titulo: t.titulo,
		semente: [...String(t.titulo)].reduce((e, t) => (e * 31 + t.charCodeAt(0)) % 99991, 7),
		cores: {
			papel: o(i.papel, "#fff6e8"),
			tinta: o(i.tinta, "#1b1b22"),
			destaque: o(i.destaque, "#ffc52e"),
			...Object.fromEntries(Object.entries(i).filter(([e, t]) => /^\w+$/.test(e) && ![
				"papel",
				"tinta",
				"destaque"
			].includes(e) && /^#[0-9a-f]{6}$/i.test(String(t))))
		},
		fontes: Object.keys(r3).includes(a) ? a : "bricolage-grotesque+dm-mono",
		cenas: s
	});
	return {
		video: l,
		codigo: "// Desenho das cenas. Leia .claude/skills/estudio/cenas.md antes de escrever.\n// Quadro = função do tempo: use lt (segundos desde o começo da cena), t (do vídeo) e DUR (duração da cena).\n\n" + l.cenas.map((e) => `// ${e.nome || e.id} · ${e.duracao} s
cena('${e.id}', () => {
${e.textos.map((e) => `  texto('${e.id}');`).join("\n")}
});
`).join("\n")
	};
}
export { eb as AREA_SEGURA, c8 as Ajustes, e4 as COMBINACOES, dx as CONTROLES_DA_CENA, mx as CONTROLES_DO_ITEM, hx as CONTROLES_DO_VIDEO, nb as CORES, c3 as CURVAS, _b as CamadaEsquema, a8 as CenaEsquema, o7 as CenaProgramada, o8 as Combinacao, i4 as DESENHOS, gb as DetalheEsquema, h4 as ESTILOS, r3 as FONTES, g6 as FORMATOS, e8 as ItemEsquema, h6 as LIMITES, K as MAXIMOS, f5 as MODELOS_DE_CENA, G as OPCOES, i3 as PALETAS, n8 as PARTES, fb as PONTOS, i8 as Palavra, e5 as Pedido, hb as PersonagemEsquema, pb as PontosEsquema, s8 as Receita, t5 as Roteiro, t7 as SONS_PRONTOS, a7 as SomDeCena, r8 as SomEsquema, f4 as TAMANHOS, a4 as TEXTO_FORMAS, g4 as TODOS_OS_ESTILOS, n7 as TRILHAS_PRONTAS, i7 as TextoDeCena, s7 as VideoCenas, r5 as VozDaCena, g3 as agenda, h3 as agendaItem, p7 as ajustarCenas, l8 as ajustesVazios, g8 as aplicarAjustes, p5 as aplicarModelo, m7 as arquivosDeCenas, l4 as baseDoDesenho, f8 as camadas, u8 as cenaVazia, h7 as conferirCenas, d5 as conferirDirecao, s3 as contraste, px as controlesDaParte, p8 as corDe, d8 as criarItem, l3 as curvaDe, c4 as desenhoDe, c7 as ehCenas, g7 as esqueletoCenas, t6 as estiloDaCena, e3 as estiloDe, _3 as eventos, s4 as idDoDesenho, _4 as idDoEstilo, u4 as imagensARefazer, n5 as imagensDoRoteiro, m3 as legenda, h8 as lerCaminho, d7 as lerCena, u3 as linhaDoTempo, o3 as luminancia, _6 as medidasDe, l5 as montarReceita, m6 as mudaAlgo, B as opcao, p4 as opcoesDoDesenho, n3 as opcoesValidas, t3 as padroesDoEstilo, m4 as pedidoDaImagem, c5 as preverRoteiro, l7 as tempoCenas, o5 as tempoDeFala, a5 as tempoDeLeitura, f6 as trocarEstilo, u5 as validarReceita, d6 as vestir };
