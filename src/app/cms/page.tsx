"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSmoothScroll } from "@/lib/useSmoothScroll";
import {
  resetCmsState,
  useCmsStore,
  writeCmsState,
} from "@/lib/galleryCms";
import {
  LOCAL_IMAGE_LIBRARY,
  type DestinationItem,
  type GalleryAspect,
  type GalleryPhotoItem,
} from "@/components/Destinations/data";
import PerspectiveText from "@/ui/PerspectiveText";
import Footer from "@/components/Footer";
import styles from "./style.module.scss";

type CmsTab = "photos" | "regions";

const ASPECT_OPTIONS: GalleryAspect[] = [
  "wide",
  "landscape",
  "portrait",
  "square",
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function CmsPage() {
  useSmoothScroll();

  const cms = useCmsStore();
  const [activeTab, setActiveTab] = useState<CmsTab>("photos");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [statusMessage, setStatusMessage] = useState<string>("");

  // New photo form state
  const [photoTitle, setPhotoTitle] = useState("");
  const [photoLocation, setPhotoLocation] = useState("");
  const [photoRegionSlug, setPhotoRegionSlug] = useState(
    cms.destinations[0]?.slug ?? "himachal-pradesh"
  );
  const [photoAspect, setPhotoAspect] = useState<GalleryAspect>("landscape");
  const [photoSrc, setPhotoSrc] = useState<string>(LOCAL_IMAGE_LIBRARY[0].src);
  const [photoSeason, setPhotoSeason] = useState("");
  const [photoElevation, setPhotoElevation] = useState("");
  const [photoCaption, setPhotoCaption] = useState("");
  const [photoFeatured, setPhotoFeatured] = useState(false);

  // New region form state
  const [newRegionName, setNewRegionName] = useState("");
  const [newRegionKicker, setNewRegionKicker] = useState("");
  const [newRegionTag, setNewRegionTag] = useState("");
  const [newRegionImage, setNewRegionImage] = useState<string>(
    LOCAL_IMAGE_LIBRARY[4].src
  );
  const [newRegionSummary, setNewRegionSummary] = useState("");

  const resolvedPhotoRegionSlug = cms.destinations.some(
    (d) => d.slug === photoRegionSlug
  )
    ? photoRegionSlug
    : (cms.destinations[0]?.slug ?? "himachal-pradesh");

  const filteredPhotos = useMemo(() => {
    if (regionFilter === "all") return cms.photos;
    return cms.photos.filter((p) => p.regionSlug === regionFilter);
  }, [cms.photos, regionFilter]);

  const showStatus = (msg: string) => {
    setStatusMessage(msg);
  };

  const handleAddPhoto = (e: FormEvent) => {
    e.preventDefault();
    const targetRegion =
      cms.destinations.find((d) => d.slug === resolvedPhotoRegionSlug) ??
      cms.destinations[0];
    if (!targetRegion || !photoTitle.trim() || !photoSrc.trim()) {
      showStatus("Please provide a title, region, and image path or URL.");
      return;
    }

    const newItem: GalleryPhotoItem = {
      id: `${targetRegion.slug}-${Date.now()}`,
      title: photoTitle.trim(),
      regionSlug: targetRegion.slug,
      regionName: targetRegion.name,
      location: photoLocation.trim() || targetRegion.name,
      aspect: photoAspect,
      src: photoSrc.trim(),
      alt: `${photoTitle.trim()} in ${targetRegion.name}`,
      ...(photoSeason.trim() ? { season: photoSeason.trim() } : {}),
      ...(photoElevation.trim() ? { elevation: photoElevation.trim() } : {}),
      ...(photoCaption.trim() ? { caption: photoCaption.trim() } : {}),
      featured: photoFeatured,
    };

    writeCmsState({
      ...cms,
      photos: [newItem, ...cms.photos],
    });

    setPhotoTitle("");
    setPhotoLocation("");
    setPhotoSeason("");
    setPhotoElevation("");
    setPhotoCaption("");
    setPhotoFeatured(false);
    showStatus(`Added "${newItem.title}" to ${targetRegion.name}.`);
  };

  const handleUpdatePhotoAspect = (id: string, aspect: GalleryAspect) => {
    writeCmsState({
      ...cms,
      photos: cms.photos.map((p) => (p.id === id ? { ...p, aspect } : p)),
    });
  };

  const handleTogglePhotoFeatured = (id: string) => {
    writeCmsState({
      ...cms,
      photos: cms.photos.map((p) =>
        p.id === id ? { ...p, featured: !p.featured } : p
      ),
    });
  };

  const handleMovePhoto = (id: string, direction: -1 | 1) => {
    const idx = cms.photos.findIndex((p) => p.id === id);
    if (idx < 0) return;
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= cms.photos.length) return;

    const next = [...cms.photos];
    const [moved] = next.splice(idx, 1);
    next.splice(swapIdx, 0, moved);
    writeCmsState({ ...cms, photos: next });
  };

  const handleDeletePhoto = (id: string, title: string) => {
    writeCmsState({
      ...cms,
      photos: cms.photos.filter((p) => p.id !== id),
    });
    showStatus(`Removed "${title}".`);
  };

  const handleUpdateDestination = (
    id: string,
    patch: Partial<DestinationItem>
  ) => {
    const nextDestinations = cms.destinations.map((d) =>
      d.id === id ? { ...d, ...patch } : d
    );
    const updated = nextDestinations.find((d) => d.id === id);
    const nextPhotos =
      updated && patch.name
        ? cms.photos.map((p) =>
            p.regionSlug === updated.slug
              ? { ...p, regionName: updated.name }
              : p
          )
        : cms.photos;

    writeCmsState({
      destinations: nextDestinations,
      photos: nextPhotos,
    });
  };

  const handleAddRegion = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = newRegionName.trim();
    const slug = slugify(cleanName);
    if (!cleanName || !slug) {
      showStatus("Enter a valid region name.");
      return;
    }
    if (cms.destinations.some((d) => d.slug === slug)) {
      showStatus(`A region with slug "${slug}" already exists.`);
      return;
    }

    const nextIndex = String(cms.destinations.length + 1).padStart(2, "0");
    const created: DestinationItem = {
      id: slug,
      slug,
      index: nextIndex,
      name: cleanName,
      kicker: (newRegionKicker.trim() || cleanName).toUpperCase(),
      accentTitle: cleanName.split(/\s+/).slice(-1)[0] || cleanName,
      tag: (newRegionTag.trim() || "CURATED EXPEDITIONS").toUpperCase(),
      summary:
        newRegionSummary.trim() ||
        `Private mountain routes and retreats across ${cleanName}.`,
      image: newRegionImage.trim() || LOCAL_IMAGE_LIBRARY[0].src,
      alt: `Himalayan landscape in ${cleanName}`,
    };

    writeCmsState({
      ...cms,
      destinations: [...cms.destinations, created],
    });

    setNewRegionName("");
    setNewRegionKicker("");
    setNewRegionTag("");
    setNewRegionSummary("");
    showStatus(`Created region "${created.name}" at /gallery/${created.slug}.`);
  };

  const handleRemoveRegion = (dest: DestinationItem) => {
    if (cms.destinations.length <= 1) {
      showStatus("At least one region must remain active.");
      return;
    }
    writeCmsState({
      destinations: cms.destinations
        .filter((d) => d.id !== dest.id)
        .map((d, i) => ({ ...d, index: String(i + 1).padStart(2, "0") })),
      photos: cms.photos.filter((p) => p.regionSlug !== dest.slug),
    });
    showStatus(`Removed region "${dest.name}".`);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(cms, null, 2));
      showStatus("Copied CMS JSON snapshot to clipboard.");
    } catch {
      showStatus("Clipboard access unavailable in this browser.");
    }
  };

  const handleReset = () => {
    resetCmsState();
    showStatus("Restored default regions and gallery frames.");
  };

  return (
    <main>
      <div className="stickyContentLayer">
        <section className={styles.section} aria-labelledby="cms-heading">
          <div className={styles.container}>
            <header className={styles.header}>
              <div className={styles.titleRow}>
                <h1 id="cms-heading" className={styles.title}>
                  <span className={styles.titleCaps}>STUDIO</span>{" "}
                  <em className={styles.titleItalic}>cms</em>
                </h1>

                <div className={styles.topActions}>
                  <Link href="/gallery" className={styles.ghostAction}>
                    <PerspectiveText label="Open Gallery ↗" />
                  </Link>
                  <button
                    type="button"
                    className={styles.ghostAction}
                    onClick={handleCopyJson}
                  >
                    Copy JSON
                  </button>
                  <button
                    type="button"
                    className={styles.ghostAction}
                    onClick={handleReset}
                  >
                    Reset Seed
                  </button>
                </div>
              </div>

              <div className={styles.subBar}>
                <div className={styles.tabs} role="tablist" aria-label="CMS sections">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "photos"}
                    className={`${styles.tabBtn} ${
                      activeTab === "photos" ? styles.tabActive : ""
                    }`}
                    onClick={() => setActiveTab("photos")}
                  >
                    Gallery Frames ({cms.photos.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "regions"}
                    className={`${styles.tabBtn} ${
                      activeTab === "regions" ? styles.tabActive : ""
                    }`}
                    onClick={() => setActiveTab("regions")}
                  >
                    Regions ({cms.destinations.length})
                  </button>
                </div>

                {statusMessage ? (
                  <p className={styles.statusMsg} role="status">
                    {statusMessage}
                  </p>
                ) : null}
              </div>
            </header>

            {activeTab === "photos" ? (
              <div className={styles.workspace}>
                <form className={styles.panel} onSubmit={handleAddPhoto}>
                  <h2 className={styles.panelTitle}>Add Gallery Frame</h2>

                  <div className={styles.field}>
                    <label htmlFor="cms-photo-region">Region</label>
                    <select
                      id="cms-photo-region"
                      value={resolvedPhotoRegionSlug}
                      onChange={(e) => setPhotoRegionSlug(e.target.value)}
                    >
                      {cms.destinations.map((d) => (
                        <option key={d.slug} value={d.slug}>
                          {d.name} (/gallery/{d.slug})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.twoCol}>
                    <div className={styles.field}>
                      <label htmlFor="cms-photo-title">Frame Title</label>
                      <input
                        id="cms-photo-title"
                        type="text"
                        placeholder="Ridge Mist Morning"
                        value={photoTitle}
                        onChange={(e) => setPhotoTitle(e.target.value)}
                        required
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="cms-photo-location">Location Label</label>
                      <input
                        id="cms-photo-location"
                        type="text"
                        placeholder="Himachal Pradesh"
                        value={photoLocation}
                        onChange={(e) => setPhotoLocation(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className={styles.twoCol}>
                    <div className={styles.field}>
                      <label htmlFor="cms-photo-aspect">Aspect Frame</label>
                      <select
                        id="cms-photo-aspect"
                        value={photoAspect}
                        onChange={(e) =>
                          setPhotoAspect(e.target.value as GalleryAspect)
                        }
                      >
                        {ASPECT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="cms-photo-season">Season</label>
                      <input
                        id="cms-photo-season"
                        type="text"
                        placeholder="Autumn"
                        value={photoSeason}
                        onChange={(e) => setPhotoSeason(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="cms-photo-src">Image Path or URL</label>
                    <input
                      id="cms-photo-src"
                      type="text"
                      placeholder="/images/triund.jpg or https://..."
                      value={photoSrc}
                      onChange={(e) => setPhotoSrc(e.target.value)}
                      required
                    />
                    <div className={styles.quickPicks}>
                      {LOCAL_IMAGE_LIBRARY.map((img) => (
                        <button
                          key={img.src}
                          type="button"
                          className={`${styles.pickChip} ${
                            photoSrc === img.src ? styles.pickActive : ""
                          }`}
                          onClick={() => setPhotoSrc(img.src)}
                        >
                          {img.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={styles.twoCol}>
                    <div className={styles.field}>
                      <label htmlFor="cms-photo-elev">Elevation Tag</label>
                      <input
                        id="cms-photo-elev"
                        type="text"
                        placeholder="Optional, e.g. 2,850M"
                        value={photoElevation}
                        onChange={(e) => setPhotoElevation(e.target.value)}
                      />
                    </div>

                    <label className={styles.checkboxRow}>
                      <input
                        type="checkbox"
                        checked={photoFeatured}
                        onChange={(e) => setPhotoFeatured(e.target.checked)}
                      />
                      <span>Feature as region lead frame</span>
                    </label>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="cms-photo-caption">Caption (Lightbox)</label>
                    <textarea
                      id="cms-photo-caption"
                      rows={2}
                      placeholder="Optional field note..."
                      value={photoCaption}
                      onChange={(e) => setPhotoCaption(e.target.value)}
                    />
                  </div>

                  <button type="submit" className={styles.primaryBtn}>
                    Publish Frame
                  </button>
                </form>

                <div className={styles.listCol}>
                  <div className={styles.filterRow}>
                    <button
                      type="button"
                      className={`${styles.filterPill} ${
                        regionFilter === "all" ? styles.filterActive : ""
                      }`}
                      onClick={() => setRegionFilter("all")}
                    >
                      All ({cms.photos.length})
                    </button>
                    {cms.destinations.map((dest) => {
                      const count = cms.photos.filter(
                        (p) => p.regionSlug === dest.slug
                      ).length;
                      return (
                        <button
                          key={dest.slug}
                          type="button"
                          className={`${styles.filterPill} ${
                            regionFilter === dest.slug
                              ? styles.filterActive
                              : ""
                          }`}
                          onClick={() => setRegionFilter(dest.slug)}
                        >
                          {dest.name} ({count})
                        </button>
                      );
                    })}
                  </div>

                  <ul className={styles.cards} role="list">
                    {filteredPhotos.map((item) => (
                      <li key={item.id} className={styles.itemCard}>
                        <div className={styles.cardThumb}>
                          <Image
                            src={item.src}
                            alt={item.alt || item.title}
                            fill
                            unoptimized={item.src.startsWith("http")}
                            sizes="120px"
                            className={styles.thumbImg}
                          />
                        </div>

                        <div className={styles.cardBody}>
                          <div className={styles.cardTop}>
                            <strong className={styles.cardName}>
                              {item.title}
                            </strong>
                            <Link
                              href={`/gallery/${item.regionSlug}`}
                              className={styles.cardSlug}
                            >
                              /{item.regionSlug} ↗
                            </Link>
                          </div>

                          <p className={styles.cardMeta}>
                            {item.location}
                            {item.season ? ` · ${item.season}` : ""}
                          </p>

                          <div className={styles.cardControls}>
                            <select
                              aria-label={`Aspect for ${item.title}`}
                              value={item.aspect}
                              onChange={(e) =>
                                handleUpdatePhotoAspect(
                                  item.id,
                                  e.target.value as GalleryAspect
                                )
                              }
                            >
                              {ASPECT_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              className={`${styles.miniBtn} ${
                                item.featured ? styles.miniActive : ""
                              }`}
                              onClick={() => handleTogglePhotoFeatured(item.id)}
                            >
                              {item.featured ? "Featured" : "Feature"}
                            </button>

                            <button
                              type="button"
                              className={styles.miniBtn}
                              onClick={() => handleMovePhoto(item.id, -1)}
                              aria-label={`Move ${item.title} up`}
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              className={styles.miniBtn}
                              onClick={() => handleMovePhoto(item.id, 1)}
                              aria-label={`Move ${item.title} down`}
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              className={styles.deleteBtn}
                              onClick={() =>
                                handleDeletePhoto(item.id, item.title)
                              }
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className={styles.workspace}>
                <form className={styles.panel} onSubmit={handleAddRegion}>
                  <h2 className={styles.panelTitle}>Create New Region</h2>

                  <div className={styles.field}>
                    <label htmlFor="cms-reg-name">Region Name</label>
                    <input
                      id="cms-reg-name"
                      type="text"
                      placeholder="e.g. Ladakh"
                      value={newRegionName}
                      onChange={(e) => setNewRegionName(e.target.value)}
                      required
                    />
                  </div>

                  <div className={styles.twoCol}>
                    <div className={styles.field}>
                      <label htmlFor="cms-reg-kicker">Bold Prefix</label>
                      <input
                        id="cms-reg-kicker"
                        type="text"
                        placeholder="TRANS"
                        value={newRegionKicker}
                        onChange={(e) => setNewRegionKicker(e.target.value)}
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="cms-reg-tag">Directory Tag</label>
                      <input
                        id="cms-reg-tag"
                        type="text"
                        placeholder="HIGH DESERT · PASSES"
                        value={newRegionTag}
                        onChange={(e) => setNewRegionTag(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="cms-reg-img">Cover Image Path or URL</label>
                    <input
                      id="cms-reg-img"
                      type="text"
                      value={newRegionImage}
                      onChange={(e) => setNewRegionImage(e.target.value)}
                      required
                    />
                    <div className={styles.quickPicks}>
                      {LOCAL_IMAGE_LIBRARY.map((img) => (
                        <button
                          key={img.src}
                          type="button"
                          className={`${styles.pickChip} ${
                            newRegionImage === img.src ? styles.pickActive : ""
                          }`}
                          onClick={() => setNewRegionImage(img.src)}
                        >
                          {img.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="cms-reg-summary">Editorial Summary</label>
                    <textarea
                      id="cms-reg-summary"
                      rows={3}
                      placeholder="Short regional overview..."
                      value={newRegionSummary}
                      onChange={(e) => setNewRegionSummary(e.target.value)}
                    />
                  </div>

                  <button type="submit" className={styles.primaryBtn}>
                    Create Region Slug
                  </button>
                </form>

                <div className={styles.listCol}>
                  <ul className={styles.regionList} role="list">
                    {cms.destinations.map((dest) => (
                      <li key={dest.id} className={styles.regionCard}>
                        <div className={styles.regionHead}>
                          <div className={styles.regionThumb}>
                            <Image
                              src={dest.image}
                              alt={dest.alt}
                              fill
                              unoptimized={dest.image.startsWith("http")}
                              sizes="88px"
                              className={styles.thumbImg}
                            />
                          </div>

                          <div className={styles.regionHeadMeta}>
                            <span className={styles.cardSlug}>
                              {dest.index} · /gallery/{dest.slug}
                            </span>
                            <h3 className={styles.cardName}>{dest.name}</h3>
                          </div>

                          <div className={styles.regionLinks}>
                            <Link
                              href={`/gallery/${dest.slug}`}
                              className={styles.miniBtn}
                            >
                              Open ↗
                            </Link>
                            <button
                              type="button"
                              className={styles.deleteBtn}
                              onClick={() => handleRemoveRegion(dest)}
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        <div className={styles.twoCol}>
                          <div className={styles.field}>
                            <label>Bold Prefix</label>
                            <input
                              type="text"
                              value={dest.kicker ?? ""}
                              onChange={(e) =>
                                handleUpdateDestination(dest.id, {
                                  kicker: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div className={styles.field}>
                            <label>Italic Emphasis</label>
                            <input
                              type="text"
                              value={dest.accentTitle ?? ""}
                              onChange={(e) =>
                                handleUpdateDestination(dest.id, {
                                  accentTitle: e.target.value,
                                })
                              }
                            />
                          </div>
                        </div>

                        <div className={styles.twoCol}>
                          <div className={styles.field}>
                            <label>Directory Right Tag</label>
                            <input
                              type="text"
                              value={dest.tag ?? ""}
                              onChange={(e) =>
                                handleUpdateDestination(dest.id, {
                                  tag: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div className={styles.field}>
                            <label>Cover Image</label>
                            <input
                              type="text"
                              value={dest.image}
                              onChange={(e) =>
                                handleUpdateDestination(dest.id, {
                                  image: e.target.value,
                                })
                              }
                            />
                          </div>
                        </div>

                        <div className={styles.field}>
                          <label>Summary</label>
                          <textarea
                            rows={2}
                            value={dest.summary}
                            onChange={(e) =>
                              handleUpdateDestination(dest.id, {
                                summary: e.target.value,
                              })
                            }
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}
