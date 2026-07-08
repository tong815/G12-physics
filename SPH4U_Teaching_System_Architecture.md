# SPH4U Teaching System Architecture

## Goal

Build a JSON-driven teaching platform instead of static notes.

Workflow:

``` text
Nelson PDF
      ↓
ChatGPT analyzes the content
      ↓
Generate Codex prompt
      ↓
Codex creates / updates JSON
      ↓
Website automatically loads JSON
      ↓
Teacher View / Student View / Lesson Script / Curriculum Designer
```

------------------------------------------------------------------------

# Philosophy

Physics should be organized as

``` text
Concept
    ↓
Definition
    ↓
Connection
    ↓
Problem
```

Not as:

``` text
Definition
    ↓
Formula
    ↓
Example
```

Every concept should belong to a knowledge tree.

------------------------------------------------------------------------

# Single Source of Truth

Every piece of information should exist only once.

Teacher pages, student pages, lesson scripts and visualizations are all
generated from JSON.

Never hard-code lesson content inside HTML.

------------------------------------------------------------------------

# Project Structure

``` text
SPH4U/

course.json

units/
    unit1.json
    unit2.json
    unit3.json
    unit4.json
    unit5.json

chapters/
    chapter1.json
    chapter2.json
    ...

lessons/
    lesson1.json
    lesson2.json
    ...

concepts/
    position.json
    displacement.json
    velocity.json
    acceleration.json
    vectors.json
    projectile.json
    relative-motion.json

data/
src/
index.html
style.css
app.js
```

------------------------------------------------------------------------

# JSON Hierarchy

## Level 1 --- Course

Contains all Units.

## Level 2 --- Unit

Contains

-   Unit knowledge tree
-   Chapters
-   Unit objectives
-   Dependencies

Example:

``` text
Dynamics
    ↓
Motion
    ↓
Force
    ↓
Circular Motion
```

------------------------------------------------------------------------

## Level 3 --- Chapter

Contains

-   Big Question
-   Knowledge Tree
-   Teacher Version
-   Student Version
-   Lesson Scripts
-   Formula Map
-   Concept Dependencies

Example:

``` text
Motion
    ↓
Position
    ↓
Displacement
    ↓
Velocity
    ↓
Acceleration
    ↓
Equations of Motion
    ↓
Vectors
    ↓
Two-Dimensional Motion
    ↓
Projectile Motion
    ↓
Relative Motion
```

------------------------------------------------------------------------

## Level 4 --- Lesson

One JSON per lesson.

Contains

-   Opening
-   Diagnostic
-   Board Writing
-   Questions
-   Examples
-   Homework
-   Exit Ticket

------------------------------------------------------------------------

## Level 5 --- Concept

Each fundamental concept has its own JSON.

Example:

``` text
velocity.json
```

Contains

-   Definition
-   Mathematical intuition
-   Physical intuition
-   Formula
-   Connections
-   Typical mistakes
-   Examples
-   Related concepts

Concepts are reused everywhere.

------------------------------------------------------------------------

# Website Pages

## 1. Teacher View

English first.

Chinese translation below every major section.

Includes

-   Big Idea
-   Knowledge Tree
-   Definitions
-   Connections
-   Mathematical Intuition
-   Physical Intuition
-   Formula Map
-   Typical Problems
-   Common Mistakes
-   Teaching Questions
-   Demonstrations
-   Extension
-   Assessment

------------------------------------------------------------------------

## 2. Student View

Simple.

Includes

-   Big Question
-   Knowledge Tree
-   Vocabulary
-   Formula Map
-   Core Ideas
-   Common Mistakes
-   Mini Practice

------------------------------------------------------------------------

## 3. Lesson Script

Practical teaching guide.

Includes

-   Opening
-   Diagnostic
-   Timing
-   Teacher dialogue
-   Board sequence
-   Examples
-   Homework
-   Exit Ticket

------------------------------------------------------------------------

## 4. Curriculum Designer

For lesson planning.

Shows

``` text
Course
    ↓
Unit
    ↓
Chapter
    ↓
Lesson
    ↓
Concept
```

Displays dependency graph.

Example:

Projectile Motion

Depends on

-   Velocity
-   Acceleration
-   Components
-   Motion Equations

Relative Motion

Depends on

-   Vector Addition
-   Components
-   Velocity

------------------------------------------------------------------------

# Standard Workflow

Whenever starting a new chapter:

1.  Upload the Nelson PDF.
2.  ChatGPT analyzes the chapter.
3.  ChatGPT generates a Codex prompt.
4.  Codex creates or updates JSON.
5.  Website automatically refreshes.
6.  Review Teacher View, Student View and Lesson Script.

Never manually write large Markdown notes.

Always update the JSON.

The website is generated from the JSON.

------------------------------------------------------------------------

# Long-Term Vision

The final project is not just an electronic textbook.

It is a reusable Physics Teaching Operating System with

-   Knowledge Trees
-   JSON database
-   Automatic lesson generation
-   Automatic teacher notes
-   Automatic student notes
-   Curriculum planning
-   Concept dependency graph

Everything is driven by structured data.
