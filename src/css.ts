export type CSS = {
	[name: string]: string;
};

const PATTERN = /['";:]/;

function tokenize(input: string): string[] {
	const tokens: string[] = [];
	let str = input;
	while (str) {
		const matched = str.match(PATTERN);
		if (typeof matched?.index !== 'number') {
			tokens.push(str);
			break;
		}
		const char = matched[0];
		const i = matched.index;
		tokens.push(str.slice(0, i));
		if ([';', ':'].includes(char)) {
			tokens.push(char);
			str = str.slice(i + 1);
			continue;
		}
		str = str.slice(i);
		const j = str.indexOf(char, 1);
		if (j === -1) break;
		tokens.push(str.slice(0, j + 1));
		str = str.slice(j + 1);
	}
	return tokens;
}

export function parseCSS(input: string): CSS {
	const tokens = tokenize(input);
	// Parse
	const result: CSS = {};
	let name: string | null = null;
	let value: string | null = null;
	for (const token of tokens) {
		if (name === null) {
			if (['"', "'", ':', ';'].includes(token[0])) continue;
			name = token.trim();
			if (!name) name = null;
			continue;
		}
		if (value === null) {
			if (token === ':') {
				value = '';
				continue;
			}
			continue;
		}
		if (token === ';') {
			value = value.trim();
			if (value) result[name] = value;
			name = null;
			value = null;
			continue;
		}
		value += token;
	}
	if (value) value = value.trim();
	if (name && value) result[name] = value;
	return result;
}
