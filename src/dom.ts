export type ClassName = 'string' | 'number' | 'boolean';

export function $(
	tag: keyof HTMLElementTagNameMap | (string & {}),
	...className: (ClassName | (string & {}))[]
): HTMLElement {
	const element = document.createElement(tag);
	element.classList.add(...className.map((c) => (c ? `l2d-${c}` : 'l2d')));
	return element;
}
