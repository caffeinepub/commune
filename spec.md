# Commune

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Full social media platform with quiet-luxury aesthetic
- **Circles system**: private/public community groups users can create, join, and post within
- **Essays feature**: long-form rich-text content type with title, cover image, body, and reading-time estimate
- **Feed**: card-based feed aggregating posts and essays from joined Circles, sorted by recency
- **Posts**: short-form text + optional image posts within a Circle
- **Quiet Mode**: user preference to suppress all non-essential notifications; only direct mentions surface
- **User profiles**: avatar, bio, display name, joined circles list
- **Navigation**: glassmorphism top navbar + sophisticated left sidebar showing joined Circles
- Authorization/login via Internet Identity

### Modify
N/A (new project)

### Remove
N/A (new project)

## Implementation Plan

### Backend (Motoko)
1. `User` record: id, displayName, bio, avatarUrl, quietMode bool, joinedCircleIds
2. `Circle` record: id, name, description, isPrivate, ownerPrincipal, memberIds, createdAt
3. `Post` record: id, circleId, authorId, contentType (#post | #essay), title (optional), body, imageUrl (optional), readingTimeMinutes (optional), createdAt, likeCount
4. CRUD for circles: createCircle, getCircle, listPublicCircles, joinCircle, leaveCircle
5. CRUD for posts/essays: createPost, getPost, getFeedForUser (aggregates from joined circles), getPostsByCircle
6. User profile: getProfile, updateProfile, toggleQuietMode
7. Likes: likePost, unlikePost

### Frontend (React + TypeScript)
1. Design system: soft charcoal (#2C2C2C range) + off-white (#F5F2EE range) palette using OKLCH tokens; Fraunces (serif display) + General Sans (body) fonts
2. Glassmorphism navbar with blur backdrop, Commune wordmark
3. Left sidebar listing joined Circles with member counts, active state highlight
4. Main feed: card-based layout, serif headings, high-quality image support, essay vs post card variants
5. Circle detail page: header, member count, post list filtered to circle
6. Essay composer: title input, body textarea (long-form), cover image upload slot
7. Post composer: short text + optional image
8. User profile page: avatar, bio, circles, posts
9. Quiet Mode toggle in settings/profile dropdown
10. Mobile-responsive layout: sidebar collapses to bottom tab or hamburger on small screens
11. Authentication gate: login with Internet Identity before accessing feed
