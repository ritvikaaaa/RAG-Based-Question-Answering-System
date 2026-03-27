# File Tree: rag-qa-sys
```
├── 📁 app
│   ├── 📁 api
│   │   ├── 📁 routes
│   │   │   ├── 🐍 __init__.py
│   │   │   ├── 🐍 documents.py
│   │   │   └── 🐍 query.py
│   │   └── 🐍 __init__.py
│   ├── 📁 background
│   │   ├── 🐍 __init__.py
│   │   └── 🐍 ingestion.py
│   ├── 📁 core
│   │   ├── 🐍 __init__.py
│   │   ├── 🐍 config.py
│   │   └── 🐍 rate_limiter.py
│   ├── 📁 data
│   ├── 📁 diagrams
│   ├── 📁 docs
│   │   └── 📝 explanations.md
│   ├── 📁 schemas
│   │   ├── 🐍 __init__.py
│   │   ├── 🐍 document.py
│   │   └── 🐍 query.py
│   ├── 📁 services
│   │   ├── 🐍 __init__.py
│   │   ├── 🐍 chunker.py
│   │   ├── 🐍 embedder.py
│   │   ├── 🐍 llm.py
│   │   ├── 🐍 loader.py
│   │   ├── 🐍 retriever.py
│   │   └── 🐍 vector_store.py
│   ├── 📁 tests
│   │   └── 🐍 test_api.py
│   ├── 📁 utils
│   │   ├── 🐍 __init__.py
│   │   ├── 🐍 file_utils.py
│   │   └── 🐍 metrics.py
│   ├── 🐍 __init__.py
│   └── 🐍 main.py
├── 📁 data
├── 📁 frontend
│   ├── 📁 app
│   │   ├── 🎨 globals.css
│   │   ├── 📄 layout.tsx
│   │   └── 📄 page.tsx
│   ├── 📁 components
│   │   ├── 📁 ui
│   │   │   ├── 📄 accordion.tsx
│   │   │   ├── 📄 alert-dialog.tsx
│   │   │   ├── 📄 alert.tsx
│   │   │   ├── 📄 aspect-ratio.tsx
│   │   │   ├── 📄 avatar.tsx
│   │   │   ├── 📄 badge.tsx
│   │   │   ├── 📄 breadcrumb.tsx
│   │   │   ├── 📄 button-group.tsx
│   │   │   ├── 📄 button.tsx
│   │   │   ├── 📄 calendar.tsx
│   │   │   ├── 📄 card.tsx
│   │   │   ├── 📄 carousel.tsx
│   │   │   ├── 📄 chart.tsx
│   │   │   ├── 📄 checkbox.tsx
│   │   │   ├── 📄 collapsible.tsx
│   │   │   ├── 📄 command.tsx
│   │   │   ├── 📄 context-menu.tsx
│   │   │   ├── 📄 dialog.tsx
│   │   │   ├── 📄 drawer.tsx
│   │   │   ├── 📄 dropdown-menu.tsx
│   │   │   ├── 📄 empty.tsx
│   │   │   ├── 📄 field.tsx
│   │   │   ├── 📄 form.tsx
│   │   │   ├── 📄 hover-card.tsx
│   │   │   ├── 📄 input-group.tsx
│   │   │   ├── 📄 input-otp.tsx
│   │   │   ├── 📄 input.tsx
│   │   │   ├── 📄 item.tsx
│   │   │   ├── 📄 kbd.tsx
│   │   │   ├── 📄 label.tsx
│   │   │   ├── 📄 menubar.tsx
│   │   │   ├── 📄 navigation-menu.tsx
│   │   │   ├── 📄 pagination.tsx
│   │   │   ├── 📄 popover.tsx
│   │   │   ├── 📄 progress.tsx
│   │   │   ├── 📄 radio-group.tsx
│   │   │   ├── 📄 resizable.tsx
│   │   │   ├── 📄 scroll-area.tsx
│   │   │   ├── 📄 select.tsx
│   │   │   ├── 📄 separator.tsx
│   │   │   ├── 📄 sheet.tsx
│   │   │   ├── 📄 sidebar.tsx
│   │   │   ├── 📄 skeleton.tsx
│   │   │   ├── 📄 slider.tsx
│   │   │   ├── 📄 sonner.tsx
│   │   │   ├── 📄 spinner.tsx
│   │   │   ├── 📄 switch.tsx
│   │   │   ├── 📄 table.tsx
│   │   │   ├── 📄 tabs.tsx
│   │   │   ├── 📄 textarea.tsx
│   │   │   ├── 📄 toast.tsx
│   │   │   ├── 📄 toaster.tsx
│   │   │   ├── 📄 toggle-group.tsx
│   │   │   ├── 📄 toggle.tsx
│   │   │   ├── 📄 tooltip.tsx
│   │   │   ├── 📄 use-mobile.tsx
│   │   │   └── 📄 use-toast.ts
│   │   ├── 📄 document-upload.tsx
│   │   ├── 📄 query-section.tsx
│   │   └── 📄 theme-provider.tsx
│   ├── 📁 hooks
│   │   ├── 📄 use-mobile.ts
│   │   └── 📄 use-toast.ts
│   ├── 📁 lib
│   │   └── 📄 utils.ts
│   ├── 📁 public
│   │   ├── 🖼️ apple-icon.png
│   │   ├── 🖼️ icon-dark-32x32.png
│   │   ├── 🖼️ icon-light-32x32.png
│   │   ├── 🖼️ icon.svg
│   │   ├── 🖼️ placeholder-logo.png
│   │   ├── 🖼️ placeholder-logo.svg
│   │   ├── 🖼️ placeholder-user.jpg
│   │   ├── 🖼️ placeholder.jpg
│   │   └── 🖼️ placeholder.svg
│   ├── 📁 styles
│   │   └── 🎨 globals.css
│   ├── ⚙️ .gitignore
│   ├── ⚙️ components.json
│   ├── 📄 next-env.d.ts
│   ├── 📄 next.config.mjs
│   ├── ⚙️ package-lock.json
│   ├── ⚙️ package.json
│   ├── ⚙️ pnpm-lock.yaml
│   ├── 📄 postcss.config.mjs
│   └── ⚙️ tsconfig.json
├── ⚙️ .gitignore
├── 📝 README.md
├── 📄 requirements.txt
└── 📄 run.sh
```