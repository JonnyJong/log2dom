import { render } from './core';
import { $ } from './dom';
import { formatSubst, getSubstitution } from './substitution';
import { SafeAny } from './types';

export function info(msg: string, ...data: SafeAny[]): HTMLElement;
export function info(...obj: any[]): HTMLElement;
export function info(...data: SafeAny[]): HTMLElement {
	return log(...data);
}

export function log(msg: string, ...data: SafeAny[]): HTMLElement;
export function log(...obj: any[]): HTMLElement;
export function log(...data: SafeAny[]): HTMLElement {
	const [subst, rest] = getSubstitution(data);
	const element = $('div', '');
	if (subst) element.append(formatSubst(...subst));
	element.append(...render(...rest));
	return element;
}

export function warn(msg: string, ...data: SafeAny[]): HTMLElement;
export function warn(...obj: any[]): HTMLElement;
export function warn(...data: SafeAny[]): HTMLElement {
	const element = log(...data);
	element.classList.add('l2d-warn');
	return element;
}

export function error(msg: string, ...data: SafeAny[]): HTMLElement;
export function error(...obj: any[]): HTMLElement;
export function error(...data: SafeAny[]): HTMLElement {
	const element = log(...data);
	element.classList.add('l2d-error');
	return element;
}

export default {
	info,
	log,
	warn,
	error,
};
