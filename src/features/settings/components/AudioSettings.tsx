"use client";

import { Switch } from "@/components/ui/switch";
import { VOICE_DUOS } from "@/features/podcast/voices";
import { useSettings } from "../context/SettingsContext";
import { ChoiceGroup, SettingsRow, SettingsRows, SettingsSection } from "./SettingsSection";

const SPEEDS = [1, 1.25, 1.5, 1.75, 2];

export default function AudioSettings() {
  const { settings, updateSettings } = useSettings();

  return (
    <div className="space-y-5">
      <SettingsSection
        title="Podcast voices"
        description="Audio is made on your device, so your script is never sent to a voice service."
      >
        <ChoiceGroup
          label="Podcast voices"
          value={settings.podcastVoiceDuo}
          options={VOICE_DUOS.map((d) => ({ id: d.value, label: d.title, hint: d.hosts }))}
          onChange={(id) => updateSettings({ podcastVoiceDuo: id })}
        />
      </SettingsSection>
      <SettingsSection title="Playback">
        <p className="text-sm font-medium mb-3">Starting speed</p>
        <ChoiceGroup
          label="Starting speed"
          value={String(settings.playbackSpeed)}
          options={SPEEDS.map((s) => ({ id: String(s), label: `${s}×` }))}
          onChange={(id) => updateSettings({ playbackSpeed: Number(id) })}
        />
        <div className="mt-6">
          <SettingsRows>
            <SettingsRow
              label="Write a podcast script for every new document"
              description="Runs after your notes are ready and uses one AI action. You choose when to create the audio."
            >
              <Switch
                checked={settings.autoGeneratePodcast}
                onCheckedChange={(checked) => updateSettings({ autoGeneratePodcast: checked })}
              />
            </SettingsRow>
          </SettingsRows>
        </div>
      </SettingsSection>
    </div>
  );
}
