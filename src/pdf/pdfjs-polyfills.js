// Chromium 119
if (typeof Promise.withResolvers !== 'function') {
	Promise.withResolvers = function () {
		let resolve, reject;
		let promise = new this((res, rej) => {
			resolve = res;
			reject = rej;
		});
		return { promise, resolve, reject };
	};
}

// Chromium 116
if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.any !== 'function') {
	AbortSignal.any = function (signals) {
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
	};
}

// Chromium 114. Unlike the native methods, these copy the buffer instead of detaching the original
function copyArrayBuffer(buffer, newLength) {
	let length = newLength === undefined ? buffer.byteLength : newLength;
	let result = new ArrayBuffer(length);
	new Uint8Array(result).set(new Uint8Array(buffer, 0, Math.min(length, buffer.byteLength)));
	return result;
}

if (typeof ArrayBuffer.prototype.transfer !== 'function') {
	Object.defineProperty(ArrayBuffer.prototype, 'transfer', {
		value(newLength) {
			return copyArrayBuffer(this, newLength);
		},
		configurable: true,
		writable: true
	});
}

if (typeof ArrayBuffer.prototype.transferToFixedLength !== 'function') {
	Object.defineProperty(ArrayBuffer.prototype, 'transferToFixedLength', {
		value(newLength) {
			return copyArrayBuffer(this, newLength);
		},
		configurable: true,
		writable: true
	});
}

// Chromium 132
if (typeof Response !== 'undefined' && typeof Response.prototype.bytes !== 'function') {
	Object.defineProperty(Response.prototype, 'bytes', {
		async value() {
			return new Uint8Array(await this.arrayBuffer());
		},
		configurable: true,
		writable: true
	});
}

if (typeof Blob !== 'undefined' && typeof Blob.prototype.bytes !== 'function') {
	Object.defineProperty(Blob.prototype, 'bytes', {
		async value() {
			return new Uint8Array(await this.arrayBuffer());
		},
		configurable: true,
		writable: true
	});
}

if (typeof URL.parse !== 'function') {
	URL.parse = function (url, base) {
		try {
			return new URL(url, base);
		}
		catch (e) {
			return null;
		}
	};
}

if (typeof Promise.try !== 'function') {
	Promise.try = function (fn, ...args) {
		return new Promise(resolve => resolve(fn(...args)));
	};
}

if (typeof Math.sumPrecise !== 'function') {
	Math.sumPrecise = function (numbers) {
		return numbers.reduce((sum, value) => sum + value, 0);
	};
}

if (typeof Uint8Array.prototype.toHex !== 'function') {
	Object.defineProperty(Uint8Array.prototype, 'toHex', {
		value() {
			let hex = '';
			for (let byte of this) {
				hex += byte.toString(16).padStart(2, '0');
			}
			return hex;
		},
		configurable: true,
		writable: true
	});
}

if (typeof Uint8Array.prototype.toBase64 !== 'function') {
	Object.defineProperty(Uint8Array.prototype, 'toBase64', {
		value() {
			if (typeof Buffer !== 'undefined') {
				return Buffer.from(this).toString('base64');
			}
			let binary = '';
			for (let i = 0; i < this.length; i += 0x8000) {
				binary += String.fromCharCode(...this.subarray(i, i + 0x8000));
			}
			return btoa(binary);
		},
		configurable: true,
		writable: true
	});
}

if (typeof Uint8Array.fromBase64 !== 'function') {
	Object.defineProperty(Uint8Array, 'fromBase64', {
		value(base64) {
			if (typeof Buffer !== 'undefined') {
				return new Uint8Array(Buffer.from(base64, 'base64'));
			}
			let binary = atob(base64);
			let bytes = new Uint8Array(binary.length);
			for (let i = 0; i < binary.length; i++) {
				bytes[i] = binary.charCodeAt(i);
			}
			return bytes;
		},
		configurable: true,
		writable: true
	});
}
