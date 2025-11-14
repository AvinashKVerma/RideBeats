import { Audio, AVPlaybackStatus } from "expo-av";
import * as FileSystem from "expo-file-system";
import api from "./api";

class AudioService {
  sound = null as any;

  async playStream(fileId: string, onStatus?: (s: AVPlaybackStatus) => void) {
    const base = api.defaults.baseURL ?? "http://10.0.2.2:5000";
    const origin = base.replace(/\/api\/v1\/?$/, "") || base;
    const url = `${origin}/api/v1/music/stream/${fileId}`;
    if (this.sound) {
      await this.sound.unloadAsync();
      this.sound = null;
    }
    const { sound } = await Audio.Sound.createAsync({ uri: url }, {}, onStatus);
    this.sound = sound;
    await this.sound.playAsync();
  }

  async pause() {
    if (!this.sound) return;
    await this.sound.pauseAsync();
  }

  async unload() {
    if (!this.sound) return;
    await this.sound.unloadAsync();
    this.sound = null;
  }

  async download(fileId: string, filename: string) {
    const base = api.defaults.baseURL ?? "http://10.0.2.2:5000";
    const origin = base.replace(/\/api\/v1\/?$/, "") || base;
    const url = `${origin}/api/v1/music/download/${fileId}`;
    const dir = (FileSystem as any).documentDirectory + "ridebeats_offline/";
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true }).catch(
      () => {}
    );
    const path = dir + filename;
    const res = await FileSystem.downloadAsync(url, path);
    return res;
  }
}

export default new AudioService();
