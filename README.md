# ⚡ Require to Import Codemod

A simple codemod example showing how to transform JavaScript code using **jscodeshift**. This project is associated with a blog post and can serve as a reference for creating your own codemods in the future.

Read the full article [here](https://alberthernandez.dev/blog/automating-large-scale-refactoring-with-codemods) 📝

---

## 🧩 About

This codemod focuses on converting CommonJS `require()` statements into ES module `import` statements. It is designed as an **educational example** to demonstrate how to:

- 🔍 Analyze and manipulate JavaScript ASTs with **jscodeshift**.
- 📄 Structure codemod code in small, descriptive functions.
- 🧠 Document transformations with **JSDoc** for clarity and maintainability.
- ⚠️ Apply codemods safely and incrementally on a codebase.

> ⚠️ **Note:** This codemod is only a **simplified example**. It does **not cover all possible cases** and is **not recommended for production environments**.

---

## 📦 Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/AlbertHernandez/require-to-import-codemod.git
cd require-to-import-codemod
npm install
```

## 🚀 Usage

You can test the codemod on a single file without making changes using the --dry and --print flags

```bash
./node_modules/.bin/jscodeshift -t require-to-import.js test-files/example.js --dry --print
```

Once you are ready, run it to apply the changes:

```bash
./node_modules/.bin/jscodeshift -t require-to-import.js test-files/example.js
```

## 📝 Notes

- ✅ This codemod is meant as a learning resource and reference.
- 🔁 Running it multiple times is safe; it will not produce duplicate imports.
- ⚡ The codemod ignores dynamic require() calls, focusing only on static patterns.
- 🛠️ Functions are small and descriptive, making it easier to understand and maintain.
- ❗ Not all edge cases are covered. Use this codemod for learning purposes only.
