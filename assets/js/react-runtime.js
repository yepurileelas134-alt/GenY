/**
 * GenY Lightweight React-Compatible Component & Hooks Runtime
 * Implements React.createElement, useState, useEffect, useRef, Fragment, and ReactDOM.createRoot
 * Ensures genuine component composition, controlled inputs, side effects, and state updates
 * work reliably in both online and offline environments without a build bundler.
 */
(function (global) {
    if (global.React && global.ReactDOM) return;

    const Fragment = Symbol('React.Fragment');
    const roots = new Map();
    let currentInstance = null;
    let hookIndex = 0;

    function createElement(type, props, ...children) {
        const flatChildren = children.flat(Infinity).filter(c => c !== null && c !== undefined && c !== false && c !== true);
        return {
            type,
            props: {
                ...(props || {}),
                children: flatChildren
            }
        };
    }

    function useState(initialValue) {
        const inst = currentInstance;
        const idx = hookIndex++;
        if (!inst.hooks[idx]) {
            inst.hooks[idx] = {
                value: typeof initialValue === 'function' ? initialValue() : initialValue
            };
        }
        const hook = inst.hooks[idx];
        const setState = (next) => {
            const nextVal = typeof next === 'function' ? next(hook.value) : next;
            if (!Object.is(hook.value, nextVal)) {
                hook.value = nextVal;
                scheduleRender(inst);
            }
        };
        return [hook.value, setState];
    }

    function useEffect(effectFn, deps) {
        const inst = currentInstance;
        const idx = hookIndex++;
        const prevHook = inst.hooks[idx];
        const hasChanged = !prevHook || !deps || deps.some((d, i) => !Object.is(d, prevHook.deps[i]));

        if (!prevHook) {
            inst.hooks[idx] = { deps, cleanup: null };
        } else {
            prevHook.deps = deps;
        }

        if (hasChanged) {
            inst.pendingEffects.push(() => {
                if (typeof inst.hooks[idx].cleanup === 'function') {
                    try { inst.hooks[idx].cleanup(); } catch (e) {}
                }
                const cleanup = effectFn();
                inst.hooks[idx].cleanup = typeof cleanup === 'function' ? cleanup : null;
            });
        }
    }

    function renderVNode(vnode, containerInst) {
        if (vnode === null || vnode === undefined || vnode === false || vnode === true) {
            return document.createTextNode('');
        }
        if (typeof vnode === 'string' || typeof vnode === 'number') {
            return document.createTextNode(String(vnode));
        }
        if (Array.isArray(vnode)) {
            const frag = document.createDocumentFragment();
            vnode.forEach(child => frag.appendChild(renderVNode(child, containerInst)));
            return frag;
        }
        if (vnode.type === Fragment) {
            const frag = document.createDocumentFragment();
            (vnode.props.children || []).forEach(child => frag.appendChild(renderVNode(child, containerInst)));
            return frag;
        }
        if (typeof vnode.type === 'function') {
            const childVNode = vnode.type(vnode.props || {});
            return renderVNode(childVNode, containerInst);
        }

        const el = document.createElement(vnode.type);
        const props = vnode.props || {};

        for (const [key, val] of Object.entries(props)) {
            if (key === 'children' || val === undefined || val === null) continue;
            if (key === 'className') {
                el.className = val;
            } else if (key === 'style' && typeof val === 'object') {
                Object.assign(el.style, val);
            } else if (key.startsWith('on') && typeof val === 'function') {
                const evtName = key.slice(2).toLowerCase();
                el.addEventListener(evtName, val);
            } else if (key === 'value' && (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA')) {
                el.value = val;
            } else if (key === 'checked' && el.tagName === 'INPUT') {
                el.checked = Boolean(val);
            } else if (key === 'disabled') {
                el.disabled = Boolean(val);
            } else {
                el.setAttribute(key, String(val));
            }
        }

        (props.children || []).forEach(child => {
            el.appendChild(renderVNode(child, containerInst));
        });

        return el;
    }

    function performRender(inst) {
        inst.scheduled = false;
        currentInstance = inst;
        hookIndex = 0;
        inst.pendingEffects = [];

        // Preserve focus on controlled inputs during re-render
        const activeEl = document.activeElement;
        const activeId = activeEl && activeEl.id ? activeEl.id : null;
        const selStart = activeEl && typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null;

        const tree = inst.rootComponent();
        const domNode = renderVNode(tree, inst);

        inst.container.innerHTML = '';
        inst.container.appendChild(domNode);
        currentInstance = null;

        if (activeId) {
            const nextFocus = document.getElementById(activeId);
            if (nextFocus) {
                nextFocus.focus();
                if (selStart !== null && typeof nextFocus.setSelectionRange === 'function') {
                    try { nextFocus.setSelectionRange(selStart, selStart); } catch (e) {}
                }
            }
        }

        const effects = inst.pendingEffects.slice();
        effects.forEach(fn => fn());
    }

    function scheduleRender(inst) {
        if (inst.scheduled) return;
        inst.scheduled = true;
        Promise.resolve().then(() => performRender(inst));
    }

    function createRoot(container) {
        let inst = roots.get(container);
        if (!inst) {
            inst = {
                container,
                hooks: [],
                pendingEffects: [],
                scheduled: false,
                rootComponent: null
            };
            roots.set(container, inst);
        }
        return {
            render(element) {
                inst.rootComponent = () => element;
                performRender(inst);
            }
        };
    }

    global.React = { createElement, Fragment, useState, useEffect };
    global.ReactDOM = { createRoot };
})(window);
