import graduateImg from '../assets/images/capybara_graduate_trophy_1797069729820.jpg';
import thinkingImg from '../assets/images/capybara_thinking_note_1797069727656.jpg';
import welcomeImg from '../assets/images/capybara_welcome_hero_1797069728509.jpg';
import cheerImg from '../assets/images/capybara_study_cheer_1797069727550.jpg';

export const CAPYBARA_ASSETS = {
  welcome: welcomeImg,
  cheer: cheerImg,
  thinking: thinkingImg,
  graduate: graduateImg,
} as const;

export type CapybaraPose = keyof typeof CAPYBARA_ASSETS;
