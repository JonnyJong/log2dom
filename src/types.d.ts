export type SafeAny =
	| { [k: string | number | symbol]: SafeAny }
	| string
	| number
	| bigint
	| boolean
	| symbol
	| null
	| undefined;
