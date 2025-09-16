import { render, renderAbbr } from './core';
import { parseCSS } from './css';
import { $ } from './dom';
import { SafeAny } from './types';

const PATTERN_SUBST = /(%(?:[oOsc]|(?:\.\d+)?[dif]))/g;
const ALLOWED_CSS_NAME_PREFIX: string[] = [
	'background',
	'border',
	'box-decoration-break',
	'box-shadow',
	'clear',
	'float',
	'color',
	'cursor',
	'display',
	'font',
	'line-height',
	'margin',
	'outline',
	'padding',
	'text',
	'white-space',
	'word-spacing',
	'word-break',
	'writing-mode',
];

export function getSubstitution(
	data: SafeAny[],
): [substitution: [msg: string, ...subst: SafeAny[]] | null, rest: SafeAny[]] {
	if (data.length === 0) return [null, []];
	const msg = data[0];
	if (typeof msg !== 'string') return [null, data];
	const subst = msg.match(PATTERN_SUBST);
	if (!subst) return [null, data];
	return [
		[msg, ...data.slice(1, subst.length + 1)],
		data.slice(subst.length + 1),
	];
}

function formatDecimal(subst: string, input: SafeAny): string {
	const parma = subst.length > 3 ? Number(subst.slice(2, -1)) : 0;
	return parseInt(input as any, 10)
		.toString()
		.padStart(parma, '0');
}

function formatFloat(subst: string, input: SafeAny): string {
	const parma = subst.length > 3 ? Number(subst.slice(2, -1)) : 0;
	return parseFloat(input as any).toFixed(parma);
}

function filterCSS(input: SafeAny): string {
	if (typeof input !== 'string') return '';
	const style = parseCSS(input);
	EACH_KEY: for (const key of Object.keys(style)) {
		const k = key.toLowerCase();
		if (ALLOWED_CSS_NAME_PREFIX.includes(k)) continue;
		for (const prefix of ALLOWED_CSS_NAME_PREFIX) {
			if (k.startsWith(`${prefix}-`)) continue EACH_KEY;
		}
		delete style[key];
	}
	return Object.entries(style)
		.map(([k, v]) => `${k}:${v}`)
		.join(';');
}

export function formatSubst(msg: string, ...subst: SafeAny[]): HTMLElement {
	const element = $('span');
	const parts = msg.split(PATTERN_SUBST);
	let i = 0;
	let css = '';
	for (const part of parts) {
		const e = $('span');
		if (css) e.style.cssText = css;
		element.append(e);
		if (part[0] !== '%' || i >= subst.length) {
			e.textContent = part;
			continue;
		}
		const value = subst[i];
		i++;
		switch (part.at(-1)) {
			case 'o':
				e.remove();
				element.append(...render(value));
				break;
			case 'O':
				e.remove();
				element.append(renderAbbr(value));
				break;
			case 's':
				e.textContent = String(value);
				break;
			case 'c':
				css = filterCSS(value);
				e.remove();
				break;
			case 'd':
			case 'i':
				e.textContent = formatDecimal(part, value);
				break;
			case 'f':
				e.textContent = formatFloat(part, value);
				break;
		}
	}
	return element;
}
