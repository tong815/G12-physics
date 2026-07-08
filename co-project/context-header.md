# Context Header

**Current Project:**

SPH4U Physics 12 Teaching Prep System

**Current Phase:**

Multilingual EN/ZH Dashboard Architecture

**Current Goal:**

Render the teaching dashboard from multilingual JSON with English only, Chinese only, and Bilingual modes. Bilingual is the default.

**Project Identity Note:**

This repository follows ACP.

Protocol repository:
https://github.com/tong815/ACP

The ACP protocol is referenced externally; this project only maintains project-specific `co-project` metadata.

**Current Repository:**

https://github.com/tong815/G12-physics

**Local Folder:**

`C:\Users\chena\Desktop\G12物理讲义`

**Current Architecture Version:**

3.0

**Current Source of Truth:**

`data/chapters.json` lists active chapter data files and JSON UI labels. Chapter content lives in multilingual JSON files such as `data/chapter-1-kinematics.json` and `data/chapters/chapter-2.json` using `{ en, zh }` language objects where possible.

**Next Expected Task:**

Use external ACP first, then local `co-project` metadata, then relevant source files. Review first-pass Chinese translations before classroom use.
