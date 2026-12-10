/**
 * codeSnippets.js — short snippets in four languages: JavaScript, Python,
 * Java and C. They are original examples written for this project.
 *
 * Each snippet is 1-3 readable lines. When typed, the lines are trimmed and
 * joined with single spaces, because the typing engine works with words
 * separated by spaces. Python snippets are therefore written so they are
 * still valid when flattened to one line.
 *
 * The practice goal is symbols: brackets, operators, quotes, semicolons,
 * underscores, pointers, and the number row.
 */

import { LENGTH_LIMITS } from '../config.js';
import { classifyLength } from '../utils/text.js';

/** [language, ...lines] where language is one of CODE_LANGUAGES. */
const RAW_SNIPPETS = [
  // --- JavaScript
  ['js', 'const total = items.reduce((sum, n) => sum + n, 0);'],
  ['js', 'for (let i = 0; i < 10; i++) {', '  console.log(i * 2);', '}'],
  ['js', 'if (score >= 90 && score <= 100) { grade = "A"; }'],
  ['js', 'const user = { name: "Ana", age: 31, active: true };'],
  ['js', 'function add(a, b) { return a + b; }'],
  ['js', 'const names = users.map((u) => u.name).filter(Boolean);'],
  ['js', 'let count = 0; count += 1; count %= 7;'],
  ['js', 'if (a !== b || c == d) { return null; }'],
  ['js', 'const [first, second, ...rest] = list;'],
  ['js', 'items.forEach((item, index) => console.log(index + ": " + item));'],
  ['js', 'const MAX_RETRY_COUNT = 5; let retry_count = 0;'],
  ['js', 'while (queue.length > 0) {', '  process(queue.shift());', '}'],
  ['js', 'const price = (cost * 1.2).toFixed(2);'],
  ['js', 'const getUser = async (id) => {', '  return await fetch("/api/user/" + id);', '};'],
  ['js', 'const isEven = (n) => n % 2 === 0;'],
  ['js', 'document.querySelector("#app").textContent = "Hello";'],
  ['js', 'try { run(); } catch (error) { console.error(error); }'],
  ['js', 'const matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];'],
  ['js', 'const label = count === 1 ? "item" : "items";'],
  ['js', 'localStorage.setItem("theme", JSON.stringify({ dark: true }));'],

  // --- Python (valid when flattened to one line)
  ['python', 'for i in range(10): print(i * 2)'],
  ['python', 'def add(a, b): return a + b'],
  ['python', 'names = [user["name"] for user in users if user["active"]]'],
  ['python', 'total = sum(x ** 2 for x in range(1, 11))'],
  ['python', 'if score >= 90 and score != 100: grade = "A"'],
  ['python', 'my_dict = {"key_one": 1, "key_two": 2, "key_three": 3}'],
  ['python', 'while count < 5: count += 1'],
  ['python', 'result = (a + b) * (c - d) / 2'],
  ['python', 'with open("notes.txt", "r") as file_handle: text = file_handle.read()'],
  ['python', 'print(f"Total: {total:.2f}")'],
  ['python', 'numbers = [3, 1, 4, 1, 5, 9, 2, 6]; numbers.sort()'],
  ['python', 'is_multiple = lambda x: x % 3 == 0'],
  ['python', 'value = int(text) if text.isdigit() else 0'],
  ['python', 'pairs = list(zip(keys, values))'],
  ['python', 'squares = {n: n * n for n in range(1, 6)}'],
  ['python', 'class Point: x = 0; y = 0'],
  ['python', 'try: run()', 'except ValueError as error: print(error)'],
  ['python', 'first, *rest = items'],

  // --- Java
  ['java', 'public static void main(String[] args) {', '  System.out.println("Hello, world!");', '}'],
  ['java', 'int[] numbers = { 3, 1, 4, 1, 5, 9 };'],
  ['java', 'for (int i = 0; i < numbers.length; i++) { sum += numbers[i]; }'],
  ['java', 'String name = "Ana"; int age = 31; boolean active = true;'],
  ['java', 'if (score >= 90 && score <= 100) { grade = \'A\'; }'],
  ['java', 'List<String> names = new ArrayList<>();'],
  ['java', 'Map<String, Integer> ages = new HashMap<>();'],
  ['java', 'private static final int MAX_RETRY_COUNT = 5;'],
  ['java', 'public int add(int a, int b) { return a + b; }'],
  ['java', 'while (queue.size() > 0) { process(queue.remove(0)); }'],
  ['java', 'try { run(); } catch (Exception e) { e.printStackTrace(); }'],
  ['java', 'double average = (double) total / count;'],
  ['java', 'String label = (count == 1) ? "item" : "items";'],
  ['java', 'for (String name : names) { System.out.println(name); }'],
  ['java', 'import java.util.Scanner;', 'Scanner input = new Scanner(System.in);'],
  ['java', 'public class Point { private int x; private int y; }'],

  // --- C
  ['c', '#include <stdio.h>'],
  ['c', 'int main(void) {', '  printf("Hello, world!\\n");', '  return 0;', '}'],
  ['c', 'int numbers[5] = { 3, 1, 4, 1, 5 };'],
  ['c', 'for (int i = 0; i < 10; i++) { sum += numbers[i]; }'],
  ['c', 'int *ptr = &value; *ptr = 42;'],
  ['c', 'char name[20] = "Ana";'],
  ['c', 'if (a != b || c == d) { return -1; }'],
  ['c', '#define MAX_SIZE 100'],
  ['c', 'struct point { int x; int y; };'],
  ['c', 'while (count < 5) { count++; }'],
  ['c', 'int add(int a, int b) { return a + b; }'],
  ['c', 'double ratio = (double) total / count;'],
  ['c', 'char *text = malloc(64 * sizeof(char));'],
  ['c', 'printf("%d + %d = %d\\n", a, b, a + b);'],
  ['c', 'unsigned int flags = (1 << 3) | (1 << 5);'],
  ['c', 'switch (key) { case 1: run(); break; default: stop(); }'],
];

/** @type {Array<{text: string, language: string, length: 'short'|'medium'|'long'}>} */
export const CODE_SNIPPETS = RAW_SNIPPETS.map(([language, ...lines]) => {
  const text = lines.map((line) => line.trim()).join(' ');
  return { text, language, length: classifyLength(text, LENGTH_LIMITS.code) };
});
