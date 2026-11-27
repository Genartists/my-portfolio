const VALID_STATUSES = new Set(["completed", "ongoing", "archived"]);
const VALID_MEDIA_TYPES = new Set(["image", "video"]);
const TEXT_FIELDS = ["tagline", "architecture", "outcome", "dateLabel"];
const URL_FIELDS = ["mediaUrl", "liveUrl", "repoUrl"];

export function parseId(rawId) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function slugify(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeTechStack(techStack) {
  if (techStack === undefined) return undefined;
  if (Array.isArray(techStack)) {
    return techStack.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof techStack === "string") {
    return techStack
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return null;
}

export function validateProjectPayload(body, { isCreate }) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object" };
  }

  const errors = [];
  const data = {};

  if (body.heading !== undefined) {
    const heading = String(body.heading).trim();
    if (!heading) errors.push("heading cannot be empty");
    else data.heading = heading;
  } else if (isCreate) {
    errors.push("heading is required");
  }

  if (body.description !== undefined) {
    const description = String(body.description).trim();
    if (!description) errors.push("description cannot be empty");
    else data.description = description;
  } else if (isCreate) {
    errors.push("description is required");
  }

  if (body.slug !== undefined) {
    const slug = slugify(body.slug);
    if (!slug) errors.push("slug must contain letters or numbers");
    else data.slug = slug;
  } else if (isCreate && data.heading) {
    data.slug = slugify(data.heading);
    if (!data.slug) errors.push("slug could not be generated from heading");
  }

  if (body.status !== undefined) {
    if (!VALID_STATUSES.has(body.status)) {
      errors.push("status must be 'completed', 'ongoing', or 'archived'");
    } else {
      data.status = body.status;
    }
  }

  if (body.mediaType !== undefined) {
    if (!VALID_MEDIA_TYPES.has(body.mediaType)) {
      errors.push("mediaType must be 'image' or 'video'");
    } else {
      data.mediaType = body.mediaType;
    }
  }

  if (body.techStack !== undefined) {
    const normalized = normalizeTechStack(body.techStack);
    if (normalized === null) {
      errors.push(
        "techStack must be an array of strings or comma-separated string",
      );
    } else {
      data.techStack = normalized;
    }
  }

  if (body.isPublished !== undefined) {
    if (typeof body.isPublished !== "boolean") {
      errors.push("isPublished must be a boolean");
    } else {
      data.isPublished = body.isPublished;
    }
  }

  if (body.sortOrder !== undefined) {
    const order = Number(body.sortOrder);
    if (!Number.isInteger(order)) {
      errors.push("sortOrder must be an integer");
    } else {
      data.sortOrder = order;
    }
  }

  for (const field of TEXT_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field] === null ? "" : String(body[field]).trim();
    }
  }

  for (const urlField of URL_FIELDS) {
    if (body[urlField] !== undefined) {
      const trimmed =
        body[urlField] === null ? "" : String(body[urlField]).trim();
      data[urlField] = trimmed || null;
    }
  }

  if (errors.length > 0) {
    return { error: errors.join("; ") };
  }

  return { data };
}
