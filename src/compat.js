// PDF.js targets browsers newer than some supported Android WebViews. This file must be imported first,
// before any module that may use these APIs while it is being evaluated.
function defineMethod(object, name, method) {
	if (object && typeof object[name] !== 'function') {
		Object.defineProperty(object, name, {
			configurable: true,
			writable: true,
			value: method
		});
	}
}

// Chromium 119
defineMethod(Promise, 'withResolvers', function withResolvers() {
	let resolve, reject;
	let promise = new this((res, rej) => {
		resolve = res;
		reject = rej;
	});
	return { promise, resolve, reject };
});

// Chromium 116
defineMethod(globalThis.AbortSignal, 'any', function any(signals) {
	let controller = new AbortController();
	for (let signal of signals) {
		if (signal.aborted) {
			controller.abort(signal.reason);
			return controller.signal;
		}
	}
	for (let signal of signals) {
		signal.addEventListener('abort', () => controller.abort(signal.reason), { once: true });
	}
	return controller.signal;
});

// Chromium 114. Unlike the native methods, these copy the buffer instead of detaching the original
function copyArrayBuffer(buffer, newLength) {
	let length = newLength === undefined ? buffer.byteLength : newLength;
	let result = new ArrayBuffer(length);
	new Uint8Array(result).set(new Uint8Array(buffer, 0, Math.min(length, buffer.byteLength)));
	return result;
}

defineMethod(ArrayBuffer.prototype, 'transfer', function transfer(newLength) {
	return copyArrayBuffer(this, newLength);
});

defineMethod(ArrayBuffer.prototype, 'transferToFixedLength', function transferToFixedLength(newLength) {
	return copyArrayBuffer(this, newLength);
});

defineMethod(URL, 'parse', function parseURL(url, base) {
	try {
		return new URL(url, base);
	}
	catch (e) {
		return null;
	}
});

defineMethod(Promise, 'try', function promiseTry(callback, ...args) {
	return new this(resolve => resolve(callback(...args)));
});

defineMethod(Math, 'sumPrecise', function sumPrecise(numbers) {
	return numbers.reduce((sum, value) => sum + value, 0);
});

defineMethod(Uint8Array.prototype, 'toHex', function toHex() {
	let result = '';
	for (let value of this) {
		result += value.toString(16).padStart(2, '0');
	}
	return result;
});