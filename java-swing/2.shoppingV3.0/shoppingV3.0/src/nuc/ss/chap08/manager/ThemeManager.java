package nuc.ss.chap08.manager;

import java.awt.Color;

public class ThemeManager {
    private static ThemeManager instance;
    private Theme currentTheme;

    public enum Theme {
        DEFAULT("默认主题", new Color(240, 240, 240), new Color(255, 255, 255), new Color(51, 51, 51)),
        DARK("暗黑主题", new Color(45, 45, 48), new Color(30, 30, 30), new Color(220, 220, 220)),
        BLUE("蓝色主题", new Color(173, 216, 230), new Color(135, 206, 250), new Color(0, 0, 139)),
        GREEN("绿色主题", new Color(144, 238, 144), new Color(152, 251, 152), new Color(0, 100, 0)),
        PINK("粉色主题", new Color(255, 182, 193), new Color(255, 192, 203), new Color(139, 0, 139));

        private String name;
        private Color backgroundColor;
        private Color panelColor;
        private Color textColor;

        Theme(String name, Color backgroundColor, Color panelColor, Color textColor) {
            this.name = name;
            this.backgroundColor = backgroundColor;
            this.panelColor = panelColor;
            this.textColor = textColor;
        }

        public String getName() {
            return name;
        }

        public Color getBackgroundColor() {
            return backgroundColor;
        }

        public Color getPanelColor() {
            return panelColor;
        }

        public Color getTextColor() {
            return textColor;
        }
    }

    private ThemeManager() {
        currentTheme = Theme.DEFAULT;
    }

    public static ThemeManager getInstance() {
        if (instance == null) {
            instance = new ThemeManager();
        }
        return instance;
    }

    public Theme getCurrentTheme() {
        return currentTheme;
    }

    public void setTheme(Theme theme) {
        this.currentTheme = theme;
    }
}