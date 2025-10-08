/* extension.js
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
 *
 * SPDX-License-Identifier: GPL-2.0-or-later
 */

/* exported init */

import GObject from 'gi://GObject';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as QuickSettings from 'resource:///org/gnome/shell/ui/quickSettings.js';

import { LegionWrapper } from './legionWrapper.js';

const defaultValue = 0.1;

const BrightnessSlider = GObject.registerClass(
class BrightnessSlider extends QuickSettings.QuickSlider {
    _init() {
        super._init({
            iconName: 'keyboard-brightness',
            icon_reactive: true,
        });

        this._wrapper = new LegionWrapper();

        this.connect('icon-clicked', () => {
            if (this.slider.value > 0) {
                this.lastEnabledValue = this.slider.value;
                this.slider.value = 0;
            } else {
                this.slider.value = this.lastEnabledValue || 0;
            }

            // this._wrapper.launchgui();
        });

        this.slider.accessible_name = _('Keyboard Brightness');
        this._sliderChangedId = this.slider.connect('notify::value', this._sliderChanged.bind(this));

        this.connect('destroy', this._onDestroy.bind(this));

        this.slider.value = defaultValue;
    }

    _lerp(min, max, i) {
        return i * (max - min) + min;
    }

    _calculateColor(value) {
        // R   -0 > 255
        // G  -50 > 255
        // B -255 > 255

        const r = Math.max(0, this._lerp(0, 255, value));
        const g = Math.max(0, this._lerp(-50, 255, value));
        const b = Math.max(0, this._lerp(-255, 255, value));

        return [r, g, b];
    }

    _sliderChanged() {
        const value = this.slider.value;
        if (value > 0) {
            this.lastEnabledValue = value;
        }

        this._wrapper.setcolor(this._calculateColor(value));
    }

    _changeSlider(value) {
        this.slider.block_signal_handler(this._sliderChangedId);
        this.slider.value = value;
        this.slider.unblock_signal_handler(this._sliderChangedId);
    }

    _onDestroy() {
    }   

});


export default class NightLightSlider extends Extension {

    _create() {
        this._brightnessSlider = new BrightnessSlider();

        const QuickSettingsPanel = Main.panel.statusArea.quickSettings
        const QuickSettingsMenu = QuickSettingsPanel.menu

        QuickSettingsMenu.addItem(this._brightnessSlider, 2);
        QuickSettingsMenu._grid.set_child_above_sibling(
            this._brightnessSlider,
            QuickSettingsPanel._brightness.quickSettingsItems[0]
        );
    }

    enable() {
        this._create();
    }

    disable() {
        this._brightnessSlider.destroy();
    }

}
