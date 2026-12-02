/*
 * Material Symbols (Rounded, weight 400) から使うアイコン。
 * https://fonts.google.com/icons
 */
import arrowRange from '@material-symbols/svg-400/rounded/arrow_range.svg?raw'
import aspectRatio from '@material-symbols/svg-400/rounded/aspect_ratio.svg?raw'
import code from '@material-symbols/svg-400/rounded/code.svg?raw'
import download from '@material-symbols/svg-400/rounded/download.svg?raw'
import height from '@material-symbols/svg-400/rounded/height.svg?raw'
import image from '@material-symbols/svg-400/rounded/image.svg?raw'
import padding from '@material-symbols/svg-400/rounded/padding.svg?raw'
import restartAlt from '@material-symbols/svg-400/rounded/restart_alt.svg?raw'
import swapHoriz from '@material-symbols/svg-400/rounded/swap_horiz.svg?raw'
import textDecrease from '@material-symbols/svg-400/rounded/text_decrease.svg?raw'
import textFields from '@material-symbols/svg-400/rounded/text_fields.svg?raw'
import textIncrease from '@material-symbols/svg-400/rounded/text_increase.svg?raw'
import title from '@material-symbols/svg-400/rounded/title.svg?raw'
import tune from '@material-symbols/svg-400/rounded/tune.svg?raw'
import visibility from '@material-symbols/svg-400/rounded/visibility.svg?raw'
import visibilityOff from '@material-symbols/svg-400/rounded/visibility_off.svg?raw'

export const icons = {
  arrow_range: arrowRange,
  aspect_ratio: aspectRatio,
  code,
  download,
  height,
  image,
  padding,
  restart_alt: restartAlt,
  swap_horiz: swapHoriz,
  text_decrease: textDecrease,
  text_fields: textFields,
  text_increase: textIncrease,
  title,
  tune,
  visibility,
  visibility_off: visibilityOff,
}

export type IconName = keyof typeof icons
