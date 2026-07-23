# Product Vision

## Purpose
Create a local-first Personal Operating System (OS) that helps an individual organize goals, projects, tasks, milestones, notes, metrics, and reviews in one responsive application.

## Problem Addressed
Users need a personal productivity system that remains fully under their control, keeps data portable, and avoids dependence on a backend service or hosted database.

## Target Users
- Individual users managing personal work and life planning
- Users who prefer ownership of their data and file-based storage
- Users who want a modern UI over a Markdown-based personal knowledge/work management system

## Expected Value
- Keep personal data on the user’s machine
- Make Markdown files the single source of truth
- Provide interactive dashboards and views over personal operating data
- Support AI-assisted summaries, prioritization, insights, and daily briefings

## MVP Scope
- Local-first single-page application
- Runs as a lightweight desktop app or browser-based app
- Uses a folder of Markdown files as the primary data store
- Represents each entity as its own Markdown file with YAML frontmatter and Markdown content
- Parses files into an internal data model and renders interactive views
- Writes edits back to the corresponding Markdown files transparently
- Provides a modern, responsive interface
- Includes AI-assisted features for summarization, prioritization, insight generation, and daily briefings

## Principles and Constraints
- Markdown files remain the single source of truth
- No database or backend service is required for the initial version
- The product must preserve complete user ownership of data
- The system should be modular enough to support future integrations without replacing the core storage model
- Product decisions should remain implementation-neutral at this stage

## Non-Goals
- Introducing a backend service for the initial version
- Replacing the Markdown-based storage layer in the MVP
- Defining integration implementations for future external systems

## Assumptions
- Users will grant the application access to a local folder of Markdown files
- AI-assisted features are part of the intended MVP experience, subject to later product and technical validation
