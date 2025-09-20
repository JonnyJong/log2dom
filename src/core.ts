import { $ } from './dom';
import { SafeAny } from './types';

type FnType = 'fn-arrow' | 'fn' | 'class';

const PATTERN_EMPTY = /^\s*$/;
const PATTERN_ARROW = /^\s*=>/;

const VOID_ELEMENTS: string[] = [
	'area',
	'base',
	'br',
	'col',
	'embed',
	'hr',
	'img',
	'input',
	'link',
	'meta',
	'param',
	'source',
	'track',
	'wbr',
];

//#region Utils

/** 格式化字符串 */
function formatString(str: string): string {
	if (str.includes('`')) return `'${str.replaceAll(`'`, `\\'`)}'`;
	if (!str.includes("'")) return `'${str}'`;
	if (!str.includes('"')) return `"${str}"`;
	return `\`${str}\``;
}

/** 获取对象类型名 */
function getObjTypeName(obj: object): string {
	const name = obj?.constructor?.name;
	if (name) return name;
	return Object.prototype.toString.call(obj).slice(8, -1);
}

/** 渲染预览内值 */
function renderInPreview(value: SafeAny): HTMLElement | string {
	switch (typeof value) {
		case 'object':
			return '{...}';
		case 'function':
			return 'ƒ';
		default:
			return render(value)[0];
	}
}

/** 获取函数参数列表 */
function getFnParamList(fn: Function): string {
	const str = String(fn);
	const i = str.indexOf('(');
	const j = str.indexOf(')');
	return str.slice(i + 1, j);
}

/** 渲染最外层对象预览 */
function renderObjectPreview(obj: object): (string | HTMLElement)[] {
	const result: (string | HTMLElement)[] = [];
	// HTML
	if (obj instanceof Document) {
		const link = $('span', 'link');
		link.textContent = obj.URL;
		return ['#document (', link, ')'];
	}
	if (obj instanceof Element) {
		const name = obj.tagName.toLowerCase();
		let e = $('span', 'html-tag');
		e.textContent = `<${name}`;
		result.push(e);
		for (const attr of obj.attributes) {
			e = $('span', 'html-attr');
			e.textContent = ` ${attr.name}`;
			result.push(e);
			if (!attr.value) continue;
			e = $('span', 'html-tag');
			e.textContent = '="';
			result.push(e);
			e = $('span', 'html-value');
			e.textContent = attr.value;
			result.push(e);
			e = $('span', 'html-tag');
			e.textContent = '"';
			result.push(e);
		}
		e = $('span', 'html-tag');
		if (VOID_ELEMENTS.includes(name)) {
			e.textContent = '>';
		} else {
			e.textContent = `></${name}>`;
		}
		result.push(e);
		return result;
	}
	// Array
	if (Array.isArray(obj)) {
		result.push(`(${obj.length}) [`);
		for (const [i, v] of obj.entries()) {
			if (i) result.push(',');
			if (i === 100) {
				result.push(' ...');
				break;
			}
			result.push(renderInPreview(v));
		}
		result.push(']');
		return result;
	}
	// Set
	if (obj instanceof Set) {
		result.push(`${getObjTypeName(obj)}(${obj.size}) {`);
		let i = 0;
		for (const v of obj) {
			if (i) result.push(',');
			if (i === 5) {
				result.push(' ...');
				break;
			}
			result.push(renderInPreview(v));
			i++;
		}
		result.push('}');
		return result;
	}
	// Map
	if (obj instanceof Map) {
		result.push(`${getObjTypeName(obj)}(${obj.size}) {`);
		let i = 0;
		for (const [k, v] of obj) {
			if (i) result.push(',');
			if (i === 5) {
				result.push(' ...');
				break;
			}
			result.push(renderInPreview(k), ' =>', renderInPreview(v));
			i++;
		}
		result.push('}');
		return result;
	}
	// Object
	if (obj.constructor && obj.constructor !== Object) {
		result.push(`${getObjTypeName(obj)} `);
	}
	result.push('{');
	let i = 0;
	for (const [k, v] of Object.entries(obj)) {
		if (i > 5) {
			result.push('...');
			break;
		}
		const kE = $('span', 'key');
		kE.textContent = k;
		const vE = $('span', 'value');
		vE.append(renderInPreview(v));
		if (i) result.push(', ');
		result.push(kE, ': ', vE);
		i++;
	}
	result.push('}');
	return result;
}

/** 渲染内层函数预览 */
function renderFunctionPreview(fn: Function): HTMLElement {
	let type: 'fn-arrow' | 'fn' | 'class' = 'fn-arrow';
	let str = String(fn);
	if (str.startsWith('function')) {
		type = 'fn';
		str = str.slice(9);
	} else if (str.startsWith('class')) {
		type = 'class';
		str = str.slice(6);
	} else {
		const i = str.indexOf(')');
		if (!PATTERN_ARROW.test(str.slice(i + 1))) type = 'fn';
	}
	if (type === 'fn-arrow') {
		const i = str.indexOf(')') + 5;
		if (PATTERN_EMPTY.test(str.slice(i, -1))) {
			str = `${str.slice(0, i + 1)}${str[i + 1] === '}' ? '}' : ' }'}}`;
		} else {
			str = `${str.slice(0, i + 1)}...}`;
		}
	} else if (type === 'fn') {
		const i = str.indexOf(')');
		str = str.slice(0, i + 1);
	} else {
		const i = str.indexOf('{');
		str = str.slice(0, i).trimEnd();
	}
	const e = $('span', 'value', type);
	e.textContent = str;
	return e;
}

function compareString(a: string, b: string): number {
	if (a === b) return 0;
	const charA = a[0];
	const charB = a[1];
	if (charA === charB) return a < b ? -1 : 1;
	if (charA === '_') return 1;
	if (charB === '_') return -1;
	const numA = Number(charA);
	const numB = Number(charB);
	const nanA = isNaN(numA);
	const nanB = isNaN(numB);
	if ((nanA && nanB) || numA === numB) return a < b ? -1 : 1;
	if (nanA) return 1;
	if (nanB) return -1;
	return numA < numB ? -1 : 1;
}

function toSort<T>(array: T[], compareFn: (a: T, b: T) => number): T[] {
	const sortedArray: T[] = [];
	for (const item of array) {
		let left = 0;
		let right = sortedArray.length;
		while (left < right) {
			const mid = Math.floor((left + right) / 2);
			if (compareFn(item, sortedArray[mid]) < 0) {
				right = mid;
			} else {
				left = mid + 1;
			}
		}
		sortedArray.splice(left, 0, item);
	}
	return sortedArray;
}

function renderKV(k: string, v: any): HTMLElement {
	const kE = $('span', 'key');
	kE.textContent = k;
	switch (typeof v) {
		case 'string':
		case 'number':
		case 'bigint':
		case 'boolean':
		case 'symbol':
		case 'undefined': {
			const item = $('div', 'item');
			const vE = render(v)[0];
			vE.classList.add('l2d-value');
			vE.classList.remove('l2d-item');
			item.append(kE, ': ', vE);
			return item;
		}
		case 'object':
		case 'function': {
			const item = $('details', 'item', 'obj');
			const summary = $('summary');
			let vE = $('span', 'value');
			if (typeof v === 'object') vE.append(...renderObjectPreview(v));
			else vE = renderFunctionPreview(v);
			summary.append(kE, ': ', vE);
			item.append(summary);
			setupObject(item, v);
			return item;
		}
	}
}

function renderMaskKV(k: string, v: string, obj: object): HTMLElement {
	const item = $('details', 'item', 'obj');
	const summary = $('summary');
	const kE = $('span', 'key');
	kE.textContent = k;
	const vE = $('span', 'value');
	vE.textContent = v;
	summary.append(kE, ': ', vE);
	item.append(summary);
	setupObject(item, obj);
	Object.setPrototypeOf(obj, null);
	return item;
}

function renderDescriptor(k: string, v: PropertyDescriptor): HTMLElement[] {
	const items: HTMLElement[] = [];
	if (v.get) {
		const item = $('details', 'item', 'obj');
		const summary = $('summary');
		const kE = $('span', 'key');
		kE.textContent = `get ${k}`;
		const vE = $('value', 'fn');
		vE.textContent = `${k}(${getFnParamList(v.get)})`;
		summary.append(kE, ': ', vE);
		item.append(summary);
		setupObject(item, v.get);
		items.push(item);
	}
	if (v.set) {
		const item = $('details', 'item', 'obj');
		const summary = $('summary');
		const kE = $('span', 'key');
		kE.textContent = `set ${k}`;
		const vE = $('value', 'fn');
		vE.textContent = `${k}(${getFnParamList(v.set)})`;
		summary.append(kE, ': ', vE);
		item.append(summary);
		setupObject(item, v.set);
		items.push(item);
	}
	if (items.length) return items;
	return [renderKV(k, v.value)];
}

/** 渲染对象缩写 */
function renderObjectAbbr(obj: object): string {
	if (obj instanceof Node) {
		let name = obj.nodeName.toLowerCase();
		if (obj instanceof Element) {
			if (obj.id) name += `#${obj.id}`;
			if (obj.classList.length)
				name += `.${[...obj.classList.values()].join('.')}`;
		}
		return name;
	}
	const name = getObjTypeName(obj);
	if (Array.isArray(obj)) return `${name}(${obj.length})`;
	if (obj instanceof Map || obj instanceof Set) return `${name}(${obj.size})`;
	return name;
}

//#region Event

/** 设置可展开的对象 */
function setupObject(e: HTMLElement, d: object) {
	e.addEventListener('toggle', () => renderObject(e, d), { once: true });
}

/** 设置 Getter */
function setupGetter(
	obj: object,
	k: string,
	item: HTMLElement,
	vE: HTMLElement,
	kE: HTMLElement,
) {
	vE.addEventListener('click', () => renderGetter(obj, k, item, vE, kE), {
		once: true,
	});
}

//#region Main

/** 渲染对象 */
function renderObject(root: HTMLElement, obj: object) {
	let descriptors = Object.entries(Object.getOwnPropertyDescriptors(obj));
	// Array
	if (Array.isArray(obj)) {
		for (const [i, v] of obj.entries()) {
			root.append(renderKV(i.toString(), v));
		}
		descriptors = descriptors.filter(
			([k]) => String(Number(k)) !== k && k !== 'length',
		);
	}
	// Set
	if (obj instanceof Set) {
		let i = 0;
		for (const v of obj) {
			root.append(
				renderMaskKV(i.toString(), renderAbbr(v).textContent, { value: v }),
			);
			i++;
		}
	}
	// Map
	if (obj instanceof Map) {
		let i = 0;
		for (const [k, v] of obj) {
			root.append(
				renderMaskKV(
					i.toString(),
					`{${renderAbbr(k).textContent} => ${renderAbbr(v).textContent}}`,
					{ key: k, value: v },
				),
			);
			i++;
		}
	}
	// Obj: Attrs
	descriptors = toSort(descriptors, ([a], [b]) => compareString(a, b));
	for (const [k, v] of descriptors) {
		root.append(...renderDescriptor(k, v));
	}
	for (const k of Object.getOwnPropertySymbols(obj)) {
		root.append(renderKV(String(k), (obj as any)[k]));
	}
	const proto = Object.getPrototypeOf(obj);
	if (!proto) return;
	// Obj: Getter
	descriptors = [];
	let grandProto = proto;
	while (grandProto) {
		descriptors.push(
			...Object.entries(Object.getOwnPropertyDescriptors(grandProto)),
		);
		grandProto = Object.getPrototypeOf(grandProto);
	}
	descriptors = descriptors.filter(([_, desc]) => !!desc.get);
	descriptors = toSort(descriptors, ([a], [b]) => compareString(a, b));
	// Array
	if (Array.isArray(obj)) {
		const item = $('div', 'item', 'getter');
		const kE = $('span', 'key');
		kE.textContent = 'length';
		const vE = $('span', 'value', 'number');
		vE.textContent = obj.length.toString();
		item.append(kE, ': ', vE);
		root.append(item);
	}
	// Map & Set
	if (obj instanceof Map || obj instanceof Set) {
		descriptors = descriptors.filter(([k]) => k !== 'size');
		const item = $('div', 'item', 'getter');
		const kE = $('span', 'key');
		kE.textContent = 'size';
		const vE = $('span', 'value', 'number');
		vE.textContent = obj.size.toString();
		item.append(kE, ': ', vE);
		root.append(item);
	}
	for (const [k, v] of descriptors) {
		if (k === '__proto__') continue;
		if (!v.get) continue;
		const item = $('div', 'item', 'getter');
		const kE = $('span', 'key');
		kE.textContent = k;
		const vE = $('span', 'value', 'waiting');
		vE.textContent = '(...)';
		item.append(kE, ': ', vE);
		setupGetter(obj, k, item, vE, kE);
		root.append(item);
	}
	// Obj: Prototype
	const item = $('details', 'item', 'obj', 'proto');
	const summary = $('summary');
	const kE = $('span', 'key');
	kE.textContent = '[[Prototype]]';
	const vE = $('span', 'value');
	vE.textContent = getObjTypeName(proto);
	summary.append(kE, ': ', vE);
	item.append(summary);
	setupObject(item, proto);
	root.append(item);
}

/** 渲染 Getter */
function renderGetter(
	obj: object,
	k: string,
	item: HTMLElement,
	vE: HTMLElement,
	kE: HTMLElement,
) {
	try {
		const value = (obj as any)[k];
		switch (typeof value) {
			case 'string':
			case 'number':
			case 'bigint':
			case 'boolean':
			case 'symbol':
			case 'undefined': {
				const newVE = render(value)[0];
				newVE.classList.add('l2d-value');
				item.append(newVE);
				vE.remove();
				return;
			}
			case 'object':
			case 'function': {
				if (value === null) {
					const newVE = $('span', 'item', 'value', 'null');
					newVE.textContent = 'null';
					item.append(newVE);
					vE.remove();
					return;
				}
				const newItem = $('details', 'item');
				const summary = $('summary');
				let newVE = $('span', 'value');
				if (typeof value === 'object') newVE.append(...renderObjectPreview(value));
				else newVE = renderFunctionPreview(value);
				summary.append(kE, ': ', newVE);
				newItem.append(summary);
				setupObject(newItem, value);
				item.before(newItem);
				item.remove();
			}
		}
	} catch (error) {
		vE.classList.remove('l2d-waiting');
		vE.textContent = String(error);
		vE.title = String(error);
		if (!(error instanceof Error)) return;
		vE.title = error.stack ?? vE.title;
	}
}

/** 渲染为简写 */
export function renderAbbr(data: SafeAny): HTMLElement {
	switch (typeof data) {
		case 'string':
		case 'number':
		case 'bigint':
		case 'boolean':
		case 'symbol':
		case 'undefined': {
			const e = $('span', 'item');
			e.textContent = String(data);
			if (typeof data === 'bigint') e.textContent += 'n';
			return e;
		}
		case 'object': {
			if (!data) {
				const e = $('span', 'item');
				e.textContent = 'null';
				return e;
			}
			const e = $('details', 'item', 'obj');
			const summary = $('summary');
			summary.textContent = renderObjectAbbr(data);
			e.append(summary);
			setupObject(e, data);
			return e;
		}
		case 'function': {
			let type: FnType;
			let str = String(data);
			const end = str.indexOf('(');
			if (str.startsWith('function')) {
				type = 'fn';
				str = str.slice(9, end);
			} else if (str.startsWith('class')) {
				type = 'class';
				str = str.slice(6, end);
			} else {
				type = 'fn-arrow';
				str = (data as Function).name;
			}
			if (str === '') str = 'anonymous';
			const e = $('details', 'item', 'obj');
			const summary = $('summary', type);
			summary.textContent = str;
			e.append(summary);
			setupObject(e, data);
			return e;
		}
	}
}

/** 渲染最外层 */
export function render(...data: SafeAny[]): HTMLElement[] {
	const result: HTMLElement[] = [];
	for (const d of data) {
		let e: HTMLElement;
		switch (typeof d) {
			case 'number':
			case 'boolean':
			case 'undefined':
			case 'symbol': {
				e = $('span', 'item', typeof d);
				e.textContent = String(d);
				break;
			}
			case 'string': {
				e = $('span', 'item', 'string');
				e.textContent = formatString(d);
				break;
			}
			case 'bigint': {
				e = $('span', 'item', 'bigint');
				e.textContent = `${String(d)}n`;
				break;
			}
			case 'object': {
				if (d === null) {
					e = $('span', 'item', 'null');
					e.textContent = 'null';
					break;
				}
				if (d instanceof Error) {
					e = $('span', 'item', 'err');
					e.textContent = d.stack ?? String(d);
					break;
				}
				e = $('details', 'item', 'obj');
				const summary = $('summary');
				summary.append(...renderObjectPreview(d));
				e.append(summary);
				setupObject(e, d);
				break;
			}
			case 'function': {
				let type: FnType = 'fn-arrow';
				let str = String(d);
				if (str.startsWith('function')) {
					type = 'fn';
					str = str.slice(9);
				} else if (str.startsWith('class')) {
					type = 'class';
					str = str.slice(6);
				}
				e = $('span', 'item', type);
				e.textContent = str;
				break;
			}
		}
		result.push(e);
	}
	return result;
}
