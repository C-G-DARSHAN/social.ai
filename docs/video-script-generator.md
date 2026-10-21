# Video Script Generator

Open **AI Content Studio → Video Script Generator**, or select **Video Script Generator** in the dashboard. Enter a topic and audience, configure platform, purpose, duration, tone, language, CTA, and optional brand/keyword/instruction details. This feature uses the existing `AI_TEXT_PROVIDER`, `AI_TEXT_MODEL`, and `AI_TEXT_API_KEY` settings. It requires workspace Live mode and never returns a sample or demo script.

The generated title, hook, scene timing, visual/camera direction, dialogue, on-screen text, transitions, complete voice-over, CTA, caption and hashtags are editable. Add/remove/reorder scenes, regenerate selected sections, copy the assembled script, and save it. Save creates a persistent workspace draft; later edits update the same record. Saved scripts can be loaded, duplicated, and deleted from the Video Script Drafts list, which is also linked from Posts & Drafts. The creator can edit/delete their draft; workspace owners and admins can manage drafts from other members. Workspace viewers cannot create, edit, or delete drafts.

## Database

The SQLite schema adds a `VideoScriptDraft` table with workspace and creator relations, idempotency key, brief metadata, serialized structured script, caption, hashtags and timestamps. Apply the additive migration to an existing database with:

```powershell
npx prisma db execute --file prisma/migrations/20261020153000_create_video_script_drafts/migration.sql --schema prisma/schema.prisma
npm run db:generate
```

The current project database has received this migration. It preserves existing post and media records. The project configures SQLite; `schema.postgresql.prisma` mirrors the new model for the optional PostgreSQL setup.

