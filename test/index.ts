import l2d from '../src';
import { SafeAny } from '../src/types';

(window as any).l2d = {
	log(...data: SafeAny[]) {
		const result = l2d.log(...data);
		document.body.append(result);
		return result;
	},
	info(...data: SafeAny[]) {
		const result = l2d.info(...data);
		document.body.append(result);
		return result;
	},
	warn(...data: SafeAny[]) {
		const result = l2d.warn(...data);
		document.body.append(result);
		return result;
	},
	error(...data: SafeAny[]) {
		const result = l2d.error(...data);
		document.body.append(result);
		return result;
	},
};

function log(...data: any[]) {
	(window as any).l2d.log(...data);
	console.log(...data);
}

function warn(...data: any[]) {
	(window as any).l2d.warn(...data);
	console.warn(...data);
}

function error(...data: any[]) {
	(window as any).l2d.error(...data);
	console.error(...data);
}

document.addEventListener('DOMContentLoaded', () => {
	function fn() {}
	class Class {
		a: number;
		constructor() {
			this.a = 1;
		}
		b() {}
		c = () => {};
		get d() {
			return this.a;
		}
		set d(v: number) {
			this.a = v;
		}
	}
	const arrowFn = () => {};
	const objA = new Class();
	log(
		123,
		456n,
		'string',
		'"',
		"'",
		`"'`,
		'"\'`',
		true,
		false,
		undefined,
		null,
		Symbol(),
		Symbol('symbol'),
		{ a: 1, b: 2 },
		fn,
		Class,
		arrowFn,
		objA,
	);
	log(
		'%O %O %O %O',
		[1, 2, 3],
		new Set([1, 2, 3]),
		new Map([
			[1, 1],
			[2, 2],
			[3, 3],
		]),
		{},
	);
	const e = document.createElement('div');
	e.classList.add('a', 'b', 'c');
	e.id = 'asd';
	e.toggleAttribute('attr');
	e.setAttribute('attr2', '2');
	e.setAttribute('attr3', '');
	const img = document.createElement('img');
	img.src = '/favicon.ico';
	log(
		'%O %O %O %O %O %O',
		document,
		document.documentElement,
		document.head,
		document.body,
		e,
		img,
	);
	log(document, document.documentElement, document.head, document.body, e, img);
	log(
		[1, 2, 3],
		new Array(200).fill(0).map((_, i) => i + 1),
		new Set([1, 2, 3]),
		new Set(new Array(200).fill(0).map((_, i) => i + 1)),
		new Map([
			[1, 1],
			[2, 2],
			[3, 3],
		]),
		new Map(new Array(200).fill(0).map((_, i) => [i + 1, i + 1])),
		{},
	);

	class Private {
		#a = 10;
		#b = () => {};
		#c(_a: any) {}
		constructor() {
			this.#b();
			this.#c(this.#a);
		}
	}

	const pri = new Private();
	log(pri);

	class Sym {
		[Symbol.iterator]() {}
	}
	const sym = new Sym();
	log(sym);

	const err = new Error('Message');
	log(err);
	warn(err);
	error(err);
	// biome-ignore lint/suspicious/useErrorMessage: <explanation>
	const err2 = new TypeError();
	log(err2, 1);
	warn(err2, 1);
	error(err2, 1);
	const err3 = new SyntaxError('abc', { cause: 0 });
	log(err3);
	warn(err3);
	error(err3);
	class A {
		get a() {
			return 'a';
		}
	}
	class B extends A {
		get b() {
			return 'b';
		}
	}
	class C extends B {
		get c() {
			return 'c';
		}
	}
	const c = new C();
	log(c);
});
