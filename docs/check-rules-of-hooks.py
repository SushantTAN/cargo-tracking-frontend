#!/usr/bin/env python3
"""
Rules-of-Hooks auditor for this codebase.

A violation is any hook call (`use*(`) that appears AFTER an early `return`
statement in the OUTER component function body, ignoring returns inside nested
function bodies (function declarations, arrow function expressions,
object-method shorthand, and class bodies).

Run from the project root:
    python3 docs/check-rules-of-hooks.py
Exit code 0 = clean, 1 = violations found.
"""
import re, os, sys

DEFAULT_COMPONENT_RE = re.compile(
    r'export\s+default\s+function\s+\w+\s*\([^)]*\)\s*\{'
)
HOOK_RE = re.compile(r'\buse[A-Z]\w*\s*\(')
RETURN_RE = re.compile(r'return\b')

def find_violations(path):
    with open(path, "r") as f:
        src = f.read()
    out = []
    for m in DEFAULT_COMPONENT_RE.finditer(src):
        body_start = m.end() - 1
        i = body_start
        brace_depth = 0
        nested_fn_stack = []
        seen_outer_return_pos = None
        while i < len(src):
            ch = src[i]
            if ch == '{':
                brace_depth += 1
                j = i - 1
                while j >= body_start and src[j] in ' \t\n\r':
                    j -= 1
                is_fn_body = False
                if j >= body_start and src[j] == ')':
                    k = j - 1
                    while k >= body_start:
                        if src[k] == ')':
                            depth = 1
                            k -= 1
                            while k >= body_start and depth > 0:
                                if src[k] == ')': depth += 1
                                elif src[k] == '(': depth -= 1
                                k -= 1
                            continue
                        if src[k:k+2] == '=>':
                            is_fn_body = True
                            break
                        k -= 1
                elif j >= body_start and src[j].isalpha():
                    end_word = j
                    start_word = end_word
                    while start_word >= body_start and (src[start_word].isalnum() or src[start_word] == '_'):
                        start_word -= 1
                    word = src[start_word+1:end_word+1]
                    if word == 'function':
                        is_fn_body = True
                if is_fn_body:
                    nested_fn_stack.append(brace_depth)
            elif ch == '}':
                brace_depth -= 1
                while nested_fn_stack and nested_fn_stack[-1] > brace_depth:
                    nested_fn_stack.pop()
                if brace_depth == 0:
                    break
            elif brace_depth == 1 and not nested_fn_stack:
                if RETURN_RE.match(src, i) and (i + 6 <= len(src)) and src[i+6] in ' (\n\t;{[':
                    seen_outer_return_pos = i
                hook_match = HOOK_RE.match(src, i)
                if hook_match and seen_outer_return_pos is not None:
                    line_no = src[:i].count('\n') + 1
                    out.append((path, line_no, hook_match.group(0)))
                    i += hook_match.end()
                    continue
            i += 1
    return out

violations = []
for root, _, files in os.walk('src/app'):
    for fn in files:
        if fn.endswith('.tsx'):
            violations.extend(find_violations(os.path.join(root, fn)))
for root, _, files in os.walk('src/components'):
    for fn in files:
        if fn.endswith('.tsx'):
            violations.extend(find_violations(os.path.join(root, fn)))

if violations:
    print("=== Rules-of-Hooks VIOLATIONS ===")
    for v in violations:
        print(f"  {v[0]}:{v[1]}: {v[2]}")
    print(f"\nTotal: {len(violations)}")
    sys.exit(1)
else:
    print("OK - no Rules-of-Hooks violations found.")
    sys.exit(0)
