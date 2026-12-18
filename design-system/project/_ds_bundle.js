/* @ds-bundle: {"format":3,"namespace":"StashDesignSystem_6f87db","components":[{"name":"Avatar","sourcePath":"components/core/Avatar.jsx"},{"name":"Badge","sourcePath":"components/core/Badge.jsx"},{"name":"Button","sourcePath":"components/core/Button.jsx"},{"name":"Input","sourcePath":"components/core/Input.jsx"},{"name":"StashDot","sourcePath":"components/core/StashDot.jsx"},{"name":"Card","sourcePath":"components/layout/Card.jsx"},{"name":"DashboardBox","sourcePath":"components/layout/DashboardBox.jsx"}],"sourceHashes":{"components/core/Avatar.jsx":"b9b03f3d3ee9","components/core/Badge.jsx":"09bc145c84aa","components/core/Button.jsx":"5677c1bd2359","components/core/Input.jsx":"8b6d52b629a7","components/core/StashDot.jsx":"f1b30fff88cb","components/layout/Card.jsx":"8b6cbdfc3ebf","components/layout/DashboardBox.jsx":"3d60e40286e2"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.StashDesignSystem_6f87db = window.StashDesignSystem_6f87db || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/core/Avatar.jsx
try { (() => {
const COLOR_MAP = {
  blue: '#5E9EF7',
  teal: '#34D49E',
  amber: '#F5B23E',
  coral: '#F47878',
  purple: '#B08FF5',
  pink: '#EC8FBB',
  green: '#5DD87E'
};
const BG_MAP = {
  blue: 'rgba(94,158,247,0.18)',
  teal: 'rgba(52,212,158,0.16)',
  amber: 'rgba(245,178,62,0.18)',
  coral: 'rgba(244,120,120,0.18)',
  purple: 'rgba(176,143,245,0.18)',
  pink: 'rgba(236,143,187,0.16)',
  green: 'rgba(93,216,126,0.16)'
};
const SIZE_MAP = {
  sm: 24,
  md: 32,
  lg: 40,
  xl: 48
};
function Avatar({
  initials,
  color,
  src,
  size = 'md',
  style: styleProp = {}
}) {
  const px = SIZE_MAP[size] || SIZE_MAP.md;
  const fg = color && COLOR_MAP[color] ? COLOR_MAP[color] : '#9390B0';
  const bg = color && BG_MAP[color] ? BG_MAP[color] : 'rgba(147,144,176,0.18)';
  const fontSize = px < 32 ? 'var(--text-xs)' : px < 40 ? 'var(--text-sm)' : 'var(--text-base)';
  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: px,
    height: px,
    borderRadius: '50%',
    flexShrink: 0,
    overflow: 'hidden',
    fontFamily: 'var(--font-sans)',
    fontWeight: 'var(--weight-semibold)',
    fontSize,
    lineHeight: '1',
    ...styleProp
  };
  if (src) {
    return /*#__PURE__*/React.createElement("span", {
      style: baseStyle
    }, /*#__PURE__*/React.createElement("img", {
      src: src,
      alt: initials,
      style: {
        width: '100%',
        height: '100%',
        objectFit: 'cover'
      }
    }));
  }
  return /*#__PURE__*/React.createElement("span", {
    style: {
      ...baseStyle,
      backgroundColor: bg,
      color: fg,
      border: `1px solid ${fg}30`
    }
  }, initials ? initials.slice(0, 2).toUpperCase() : '?');
}
Object.assign(__ds_scope, { Avatar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Avatar.jsx", error: String((e && e.message) || e) }); }

// components/core/Badge.jsx
try { (() => {
const ACCENT_DARK = {
  blue: {
    base: '#5E9EF7',
    bg: 'rgba(94,158,247,0.13)'
  },
  teal: {
    base: '#34D49E',
    bg: 'rgba(52,212,158,0.12)'
  },
  amber: {
    base: '#F5B23E',
    bg: 'rgba(245,178,62,0.13)'
  },
  coral: {
    base: '#F47878',
    bg: 'rgba(244,120,120,0.13)'
  },
  purple: {
    base: '#B08FF5',
    bg: 'rgba(176,143,245,0.12)'
  },
  pink: {
    base: '#EC8FBB',
    bg: 'rgba(236,143,187,0.12)'
  },
  green: {
    base: '#5DD87E',
    bg: 'rgba(93,216,126,0.12)'
  },
  golden: {
    base: '#F5B23E',
    bg: 'rgba(245,178,62,0.13)'
  },
  red: {
    base: '#F47878',
    bg: 'rgba(244,120,120,0.13)'
  },
  gray: {
    base: '#9390B0',
    bg: 'rgba(147,144,176,0.12)'
  }
};
function Badge({
  children,
  color = 'gray',
  size = 'md',
  style: styleProp = {}
}) {
  const palette = ACCENT_DARK[color] || ACCENT_DARK.gray;
  const sizeMap = {
    sm: {
      fontSize: 'var(--text-xs)',
      padding: '2px 6px',
      borderRadius: '4px'
    },
    md: {
      fontSize: 'var(--text-xs)',
      padding: '3px 8px',
      borderRadius: '5px'
    },
    lg: {
      fontSize: 'var(--text-sm)',
      padding: '4px 10px',
      borderRadius: '7px'
    }
  };
  const style = {
    display: 'inline-flex',
    alignItems: 'center',
    fontFamily: 'var(--font-sans)',
    fontWeight: 'var(--weight-medium)',
    lineHeight: '1',
    backgroundColor: palette.bg,
    color: palette.base,
    border: `1px solid ${palette.base}30`,
    ...(sizeMap[size] || sizeMap.md),
    ...styleProp
  };
  return /*#__PURE__*/React.createElement("span", {
    style: style
  }, children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Badge.jsx", error: String((e && e.message) || e) }); }

// components/core/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const BASE = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  fontFamily: 'var(--font-sans)',
  fontWeight: 'var(--weight-medium)',
  lineHeight: '1',
  border: 'none',
  cursor: 'pointer',
  userSelect: 'none',
  transition: 'background var(--transition-fast), color var(--transition-fast), border-color var(--transition-fast), opacity var(--transition-fast)',
  textDecoration: 'none',
  whiteSpace: 'nowrap'
};
const VARIANTS = {
  primary: {
    background: 'rgba(255,255,255,0.1)',
    color: 'var(--text-primary)',
    border: '1px solid rgba(255,255,255,0.13)'
  },
  secondary: {
    background: 'var(--bg-elevated)',
    color: 'var(--text-secondary)',
    border: '1px solid var(--border)'
  },
  ghost: {
    background: 'transparent',
    color: 'var(--text-muted)',
    border: '1px solid transparent'
  },
  danger: {
    background: 'rgba(244,120,120,0.13)',
    color: 'var(--color-danger)',
    border: '1px solid rgba(244,120,120,0.3)'
  },
  accent: {
    background: 'rgba(176,143,245,0.13)',
    color: 'var(--color-stash-purple)',
    border: '1px solid rgba(176,143,245,0.3)'
  }
};
const HOVER_VARIANTS = {
  primary: {
    background: 'rgba(255,255,255,0.15)',
    borderColor: 'rgba(255,255,255,0.22)'
  },
  secondary: {
    background: 'var(--bg-elevated)',
    borderColor: 'var(--border-hover)'
  },
  ghost: {
    background: 'var(--bg-elevated)',
    color: 'var(--text-secondary)',
    borderColor: 'var(--border)'
  },
  danger: {
    background: 'rgba(244,120,120,0.2)',
    borderColor: 'rgba(244,120,120,0.5)'
  },
  accent: {
    background: 'rgba(176,143,245,0.2)',
    borderColor: 'rgba(176,143,245,0.5)'
  }
};
const SIZES = {
  sm: {
    fontSize: 'var(--text-xs)',
    padding: '4px 10px',
    borderRadius: 'var(--radius-md)'
  },
  md: {
    fontSize: 'var(--text-sm)',
    padding: '7px 14px',
    borderRadius: 'var(--radius-md)'
  },
  lg: {
    fontSize: 'var(--text-base)',
    padding: '10px 18px',
    borderRadius: 'var(--radius-md)'
  }
};
function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  onClick,
  type = 'button',
  style: styleProp = {},
  ...props
}) {
  const [hovered, setHovered] = React.useState(false);
  const variantStyle = VARIANTS[variant] || VARIANTS.primary;
  const hoverStyle = hovered && !disabled ? HOVER_VARIANTS[variant] || {} : {};
  const style = {
    ...BASE,
    ...variantStyle,
    ...(SIZES[size] || SIZES.md),
    ...hoverStyle,
    opacity: disabled ? 0.35 : 1,
    cursor: disabled ? 'not-allowed' : 'pointer',
    ...styleProp
  };
  return /*#__PURE__*/React.createElement("button", _extends({
    type: type,
    disabled: disabled,
    onClick: onClick,
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
    style: style
  }, props), children);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Button.jsx", error: String((e && e.message) || e) }); }

// components/core/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function Input({
  label,
  id,
  hint,
  error,
  size = 'md',
  style: styleProp = {},
  ...inputProps
}) {
  const [focused, setFocused] = React.useState(false);
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  const inputStyle = {
    width: '100%',
    fontFamily: 'var(--font-sans)',
    fontSize: size === 'sm' ? 'var(--text-xs)' : 'var(--text-sm)',
    fontWeight: 'var(--weight-regular)',
    color: 'var(--text-primary)',
    background: focused ? 'var(--bg-input)' : 'var(--bg-elevated)',
    border: `1px solid ${error ? 'rgba(244,120,120,0.5)' : focused ? 'var(--border-strong)' : 'var(--border)'}`,
    borderRadius: 'var(--radius-md)',
    padding: size === 'sm' ? '5px 10px' : '7px 12px',
    outline: 'none',
    transition: 'border-color var(--transition-fast), background var(--transition-fast)',
    boxSizing: 'border-box'
  };
  const labelStyle = {
    display: 'block',
    fontFamily: 'var(--font-sans)',
    fontSize: 'var(--text-xs)',
    fontWeight: 'var(--weight-semibold)',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '5px'
  };
  const hintStyle = {
    fontFamily: 'var(--font-sans)',
    fontSize: 'var(--text-xs)',
    color: error ? 'var(--color-danger)' : 'var(--text-placeholder)',
    marginTop: '4px',
    display: 'block'
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      ...styleProp
    }
  }, label && /*#__PURE__*/React.createElement("label", {
    htmlFor: inputId,
    style: labelStyle
  }, label), /*#__PURE__*/React.createElement("input", _extends({
    id: inputId,
    style: inputStyle,
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false)
  }, inputProps)), (hint || error) && /*#__PURE__*/React.createElement("span", {
    style: hintStyle
  }, error || hint));
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Input.jsx", error: String((e && e.message) || e) }); }

// components/core/StashDot.jsx
try { (() => {
const COLOR_MAP = {
  blue: '#5E9EF7',
  teal: '#34D49E',
  amber: '#F5B23E',
  coral: '#F47878',
  purple: '#B08FF5',
  pink: '#EC8FBB',
  green: '#5DD87E'
};
const GLOW_MAP = {
  blue: 'rgba(94,158,247,0.4)',
  teal: 'rgba(52,212,158,0.35)',
  amber: 'rgba(245,178,62,0.4)',
  coral: 'rgba(244,120,120,0.4)',
  purple: 'rgba(176,143,245,0.4)',
  pink: 'rgba(236,143,187,0.35)',
  green: 'rgba(93,216,126,0.35)'
};
function StashDot({
  color = 'blue',
  size = 'md',
  glow = false,
  style: styleProp = {}
}) {
  const sizeMap = {
    xs: 6,
    sm: 8,
    md: 10,
    lg: 14,
    xl: 18
  };
  const px = sizeMap[size] || sizeMap.md;
  const base = COLOR_MAP[color] || COLOR_MAP.blue;
  const glowColor = GLOW_MAP[color] || GLOW_MAP.blue;
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-block',
      width: px,
      height: px,
      borderRadius: '50%',
      backgroundColor: base,
      flexShrink: 0,
      boxShadow: glow ? `0 0 ${px}px ${glowColor}` : 'none',
      ...styleProp
    }
  });
}
Object.assign(__ds_scope, { StashDot });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/StashDot.jsx", error: String((e && e.message) || e) }); }

// components/layout/Card.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function Card({
  children,
  padding = 'md',
  shadow = 'sm',
  style: styleProp = {},
  onClick,
  ...props
}) {
  const [hovered, setHovered] = React.useState(false);
  const paddingMap = {
    none: '0',
    sm: 'var(--space-3)',
    md: 'var(--space-4)',
    lg: 'var(--space-6)'
  };
  const shadowMap = {
    none: 'none',
    xs: 'var(--shadow-xs)',
    sm: 'var(--shadow-sm)',
    md: 'var(--shadow-md)'
  };
  const isClickable = typeof onClick === 'function';
  return /*#__PURE__*/React.createElement("div", _extends({
    onClick: onClick,
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
    style: {
      background: 'var(--bg-surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: paddingMap[padding] || paddingMap.md,
      boxShadow: shadowMap[shadow] || shadowMap.sm,
      cursor: isClickable ? 'pointer' : 'default',
      transition: 'box-shadow var(--transition-fast), border-color var(--transition-fast)',
      borderColor: isClickable && hovered ? 'var(--border-strong)' : 'var(--border)',
      ...styleProp
    }
  }, props), children);
}
Object.assign(__ds_scope, { Card });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/layout/Card.jsx", error: String((e && e.message) || e) }); }

// components/layout/DashboardBox.jsx
try { (() => {
function DashboardBox({
  title,
  icon,
  children,
  actions,
  style: styleProp = {}
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
      background: 'var(--bg-surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--shadow-sm)',
      ...styleProp
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "drag-handle",
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-2)',
      padding: 'var(--space-3) var(--space-4)',
      borderBottom: '1px solid var(--border-subtle)',
      cursor: 'grab',
      userSelect: 'none',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-base)',
      lineHeight: 1,
      flexShrink: 0
    }
  }, icon), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-sm)',
      fontWeight: 'var(--weight-medium)',
      color: 'var(--text-secondary)'
    }
  }, title), actions && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-1)',
      flexShrink: 0
    }
  }, actions)), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflow: 'auto',
      padding: 'var(--space-4)'
    }
  }, children));
}
Object.assign(__ds_scope, { DashboardBox });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/layout/DashboardBox.jsx", error: String((e && e.message) || e) }); }

__ds_ns.Avatar = __ds_scope.Avatar;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Button = __ds_scope.Button;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.StashDot = __ds_scope.StashDot;

__ds_ns.Card = __ds_scope.Card;

__ds_ns.DashboardBox = __ds_scope.DashboardBox;

})();
