"use client";

import { useState } from "react";
import { CoverAdjust } from "@/components/builder/CoverAdjust";
import { coverFocus, coverImgStyle } from "@/lib/cover";
import { DEFAULT_MESSAGE_TITLE } from "@/components/templates/sections/Couple";
import { DEFAULT_CLOSING_TITLE } from "@/components/templates/art/ArtTemplate";
import type { CeremonyType } from "@prisma/client";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { CEREMONY_LABELS, CEREMONY_TYPES, occasionLabel } from "@/lib/ceremonies";
import { isWeddingEvent } from "@/lib/events";
import { splitHostNames } from "@/lib/format";
import { FONT_PAIRINGS, isFontPairingKey } from "@/lib/templates/fonts";
import { accentFromManifest } from "@/lib/templates/registry";
import { useFamilies, useManifest } from "@/components/templates/DesignsProvider";
import { KindTabs } from "@/components/templates/KindTabs";
import { kindOf } from "@/lib/templates/kinds";
import type { InvitationSource } from "@/lib/invitation/compose";

type Patch = Partial<InvitationSource>;

export function DetailsPanel({
  source,
  onChange,
  onCoverUpload,
  onCoverRemove,
  coverBusy,
}: {
  source: InvitationSource;
  onChange: (patch: Patch) => void;
  onCoverUpload: (file: File) => void;
  onCoverRemove: () => void;
  coverBusy: boolean;
}) {
  const wedding = isWeddingEvent(source.eventType);
  const [adjusting, setAdjusting] = useState(false);
  const focus = coverFocus(source.coverFocusX, source.coverFocusY, source.coverZoom);
  const offered = useFamilies(source.eventType);
  const manifest = useManifest(source.templateId);
  // A design nobody else can pick (a hidden one, or one made privately for
  // this host) still shows as theirs, so it can be chosen back after a look
  // at the others.
  // A design made privately for this host stays offered even after they
  // switch away from it — otherwise one look at another design loses it.
  const privateManifest = useManifest(source.privateTemplateId ?? source.templateId);
  const extras = [privateManifest, manifest].filter(
    (m, i, all) =>
      !offered.some((f) => f.templateId === m.templateId) &&
      all.findIndex((x) => x.templateId === m.templateId) === i,
  );
  const families = [...extras, ...offered];
  // Opens on the kind of card they already have.
  const [picked, setKind] = useState(kindOf(manifest));
  const kind = families.some((f) => kindOf(f) === picked) ? picked : "flat";
  // What the accent lands on with nothing chosen: the ceremony's own swatch,
  // else the family default (CLAUDE.md Sections 4.4 and 7).
  const inherited = accentFromManifest(manifest, source.ceremonyType, null);
  const pairing =
    source.fontPairing && isFontPairingKey(source.fontPairing)
      ? source.fontPairing
      : manifest.defaultFontPairing;

  return (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {wedding && (
        <>
          <div>
            <span className="field-label">Ceremony</span>
            <div className="chiprow">
              {CEREMONY_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  className="chip"
                  aria-pressed={source.ceremonyType === type}
                  onClick={() =>
                    // A new ceremony starts from its own word: wording typed
                    // for the old one must not stick to the new one.
                    type !== source.ceremonyType &&
                    onChange({ ceremonyType: type as CeremonyType, customCeremonyName: null })
                  }
                >
                  {/* each ceremony in its own accent, so the colour system is
                      visible while choosing rather than a surprise afterwards */}
                  <i style={{ background: accentFromManifest(manifest, type, null) }} />
                  {CEREMONY_LABELS[type]}
                </button>
              ))}
            </div>
          </div>

        </>
      )}

      {source.ceremonyType === "custom" ? (
        <Input
          id="customCeremonyName"
          label="Ceremony name"
          placeholder="Mappillai Azhaippu"
          maxLength={60}
          value={source.customCeremonyName ?? ""}
          onChange={(e) => onChange({ customCeremonyName: e.target.value || null })}
        />
      ) : (
        <div>
          <Input
            id="customCeremonyName"
            label="Wording on the invitation"
            placeholder={occasionLabel(source.ceremonyType, null, source.eventType)}
            maxLength={60}
            value={source.customCeremonyName ?? ""}
            onChange={(e) => onChange({ customCeremonyName: e.target.value || null })}
          />
          <p className="dim" style={{ fontSize: ".8rem", marginTop: ".35rem" }}>
            Leave empty to use “{occasionLabel(source.ceremonyType, null, source.eventType)}”, or type your own, e.g. a different spelling.
          </p>
        </div>
      )}

      {families.length > 1 && (
        <div>
          <span className="field-label">Design</span>
          <KindTabs designs={families} kind={kind} onKind={setKind} />
          <div className="chiprow">
            {families.filter((f) => kindOf(f) === kind).map((family) => (
              <button
                key={family.templateId}
                type="button"
                className="chip"
                aria-pressed={source.templateId === family.templateId}
                // Palettes differ between families, so a swatch chosen in one
                // is dropped when moving to another rather than silently
                // resolving to a colour the customer never picked.
                onClick={() =>
                  onChange({
                    templateId: family.templateId,
                    // The preview draws from the resolved design, so it has to
                    // travel with the choice or the old artwork stays up.
                    design: family,
                    accentKey: null,
                    fontPairing: null,
                  })
                }
              >
                <i style={{ background: family.tokens.brand }} />
                {family.name}
              </button>
            ))}
          </div>
          <p className="dim" style={{ fontSize: "var(--t-xs)", marginTop: ".5rem" }}>
            {manifest.tagline}
          </p>
        </div>
      )}

      <div>
        <span className="field-label">Accent colour</span>
        <div className="chiprow">
          <button
            type="button"
            className="chip"
            aria-pressed={source.accentKey === null}
            onClick={() => onChange({ accentKey: null })}
          >
            <i style={{ background: inherited }} />
            {source.ceremonyType && source.ceremonyType !== "custom"
              ? `${CEREMONY_LABELS[source.ceremonyType]} default`
              : "Design default"}
          </button>
          {manifest.accents.map((swatch) => (
            <button
              key={swatch.key}
              type="button"
              className="chip"
              aria-pressed={source.accentKey === swatch.key}
              onClick={() => onChange({ accentKey: swatch.key })}
            >
              <i style={{ background: swatch.hex }} />
              {swatch.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="field-label">Lettering</span>
        <div className="chiprow">
          {manifest.fontPairings.map((key) => (
            <button
              key={key}
              type="button"
              className="chip chip-type"
              aria-pressed={pairing === key}
              onClick={() =>
                onChange({ fontPairing: key === manifest.defaultFontPairing ? null : key })
              }
            >
              <span style={{ fontFamily: FONT_PAIRINGS[key].display }}>
                {FONT_PAIRINGS[key].name}
              </span>
            </button>
          ))}
        </div>
        <p className="dim" style={{ fontSize: "var(--t-xs)", marginTop: ".5rem" }}>
          {FONT_PAIRINGS[pairing].note}
        </p>
      </div>

      <div className="form-grid three">
        <Input
          id="date"
          label="Date"
          type="date"
          value={source.date ?? ""}
          onChange={(e) => onChange({ date: e.target.value || null })}
        />
        <Input
          id="startTime"
          label="Starts"
          type="time"
          value={source.startTime ?? ""}
          onChange={(e) => onChange({ startTime: e.target.value || null })}
        />
        <Input
          id="endTime"
          label="Ends"
          type="time"
          value={source.endTime ?? ""}
          onChange={(e) => onChange({ endTime: e.target.value || null })}
        />
      </div>

      <Input
        id="venueName"
        label="Venue"
        placeholder="Wisma Tamil Bell Club"
        maxLength={120}
        value={source.venueName ?? ""}
        onChange={(e) => onChange({ venueName: e.target.value || null })}
      />

      <Textarea
        id="address"
        label="Address"
        rows={3}
        maxLength={400}
        value={source.address ?? ""}
        onChange={(e) => onChange({ address: e.target.value || null })}
      />

      <Input
        id="mapLink"
        label="Map link"
        type="url"
        placeholder="https://maps.app.goo.gl/…"
        value={source.mapLink ?? ""}
        onChange={(e) => onChange({ mapLink: e.target.value || null })}
      />

      <div>
        <Input
          id="messageTitle"
          label="Message title"
          maxLength={60}
          placeholder="No title (hidden)"
          value={source.messageTitle ?? DEFAULT_MESSAGE_TITLE}
          onChange={(e) => onChange({ messageTitle: e.target.value })}
        />
        <p className="field-hint" style={{ marginTop: ".35rem", fontSize: "var(--t-xs)", color: "var(--ink-dim)" }}>
          The small heading above your message. Change it, or clear it to hide it.
        </p>
      </div>

      <Textarea
        id="description"
        label="Message to your guests"
        rows={4}
        maxLength={1200}
        placeholder="Turmeric, laughter and a little chaos."
        value={source.description ?? ""}
        onChange={(e) => onChange({ description: e.target.value || null })}
      />

      <div>
        <span className="field-label">Closing words</span>
        <p className="field-hint" style={{ margin: ".2rem 0 .6rem", fontSize: "var(--t-xs)", color: "var(--ink-dim)" }}>
          The words at the very end of your invitation.
        </p>
        <div style={{ display: "grid", gap: ".8rem" }}>
          <Input
            id="closingTitle"
            label="Small heading"
            maxLength={60}
            placeholder="No heading (hidden)"
            value={source.closingTitle ?? DEFAULT_CLOSING_TITLE}
            onChange={(e) => onChange({ closingTitle: e.target.value })}
          />
          <Input
            id="closingText"
            label="Main line"
            maxLength={120}
            placeholder={source.hostNames || "Your names"}
            value={source.closingText ?? ""}
            onChange={(e) => onChange({ closingText: e.target.value || null })}
          />
        </div>
        <p className="field-hint" style={{ marginTop: ".35rem", fontSize: "var(--t-xs)", color: "var(--ink-dim)" }}>
          Leave the main line empty to show your names, e.g. try “Families of {source.hostNames || "the couple"}”.
        </p>
      </div>

      {wedding && (() => {
        const [one, two] = splitHostNames(source.hostNames);
        const side = (who: string, f: "fatherOne" | "fatherTwo", m: "motherOne" | "motherTwo") => (
          <div className="parents-side">
            <p className="parents-who">{who}&rsquo;s parents</p>
            <Input id={f} label="Father" maxLength={80} placeholder="e.g. Mr. Rajan Muthu"
              value={source[f] ?? ""} onChange={(e) => onChange({ [f]: e.target.value || null })} />
            <Input id={m} label="Mother" maxLength={80} placeholder="e.g. Mrs. Lakshmi Rajan"
              value={source[m] ?? ""} onChange={(e) => onChange({ [m]: e.target.value || null })} />
          </div>
        );
        return (
          <fieldset className="parents-set">
            <legend>Parents</legend>
            <p className="dim">Optional. Shown on the invitation under &ldquo;With the blessings of&rdquo;. Write the names as you want guests to read them, e.g. &ldquo;Late Mr. Kumar&rdquo;.</p>
            {side(one || "First", "fatherOne", "motherOne")}
            {side(two || "Second", "fatherTwo", "motherTwo")}
          </fieldset>
        );
      })()}

      {kindOf(manifest) === "popup" ? (
        <div>
          <span className="field-label">Photos</span>
          <p className="dim" style={{ fontSize: "var(--t-xs)" }}>
            A 3D card shows your names only. Add photos in the <b>Gallery</b> tab and guests will see them further down.
            {source.coverPhotoUrl && " Your cover photo is kept, and comes back if you choose a flat card."}
          </p>
        </div>
      ) : (
        <div>
          <span className="field-label">Cover photo</span>
          {source.coverPhotoUrl ? (
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <span style={{ height: 96, width: 78, overflow: "hidden", borderRadius: 10, border: "1px solid var(--edge)", flex: "none", display: "block" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={source.coverPhotoUrl} alt="Current cover" style={{ width: "100%", height: "100%", display: "block", ...coverImgStyle(focus) }} />
              </span>
              <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
                <Button type="button" size="sm" disabled={coverBusy} onClick={() => setAdjusting(true)}>
                  Adjust photo
                </Button>
                <Button type="button" variant="danger" size="sm" disabled={coverBusy} onClick={onCoverRemove}>
                  Remove
                </Button>
              </div>
            </div>
          ) : (
            <input
              type="file"
              accept="image/*"
              disabled={coverBusy}
              className="filedrop"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onCoverUpload(file);
                e.target.value = "";
              }}
            />
          )}
          {coverBusy && <p className="dim" style={{ fontSize: "var(--t-xs)", marginTop: ".5rem" }}>Uploading…</p>}
          {source.coverPhotoUrl && (
            <p className="dim" style={{ fontSize: "var(--t-xs)", marginTop: ".5rem" }}>
              Use <b>Adjust photo</b> to keep faces clear of the seal on the opening screen.
            </p>
          )}
          {adjusting && source.coverPhotoUrl && (
            <CoverAdjust
              src={source.coverPhotoUrl}
              value={focus}
              onClose={() => setAdjusting(false)}
              onSave={(f) => {
                onChange({ coverFocusX: f.x, coverFocusY: f.y, coverZoom: f.zoom });
                setAdjusting(false);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
