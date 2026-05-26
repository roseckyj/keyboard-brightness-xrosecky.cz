
import Gio from 'gi://Gio'

import { Lock } from './lock.js'
import { ProcessManager } from './processManager.js'

export class LegionWrapper {
  constructor () {
    const launcher = new Gio.SubprocessLauncher({
      flags: Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_SILENCE
    })
    // ensure we do not get any translated texts when parsing command response
    launcher.setenv('LC_ALL', 'C.UTF-8', true)
    this._pm = new ProcessManager(launcher)

    // this lock stops multiple entities from running in parallel (at
    // least as far as this extension is concerned), which often clogs
    // the I2C bus and leads to detection or command execution errors
    this._processLock = new Lock()
  }

  // Try to set a value
  async setcolor (color) {
    this.targetColor = color;
    if (this._processLock.queueLength > 0) return;

    // await this._processLock.acquire()
    color = this.targetColor;
    await this._pm.spawn(
      ['legion-kb-rgb', 'set', '-e', 'Static', '-c', [...color, ...color, ...color, ...color].map((a) => Math.round(a)).join(",")])
      .wait_async();
    // await this._processLock.release()
  }

  async launchgui() {
    await this._pm.spawn(
      ['legion-kb-rgb', '--gui'])
      .wait_async()
  }
}
