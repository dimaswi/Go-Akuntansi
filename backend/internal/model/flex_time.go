package model

import (
	"database/sql/driver"
	"fmt"
	"strings"
	"time"
)

// FlexTime wraps time.Time so JSON unmarshaling accepts both "YYYY-MM-DD"
// (from HTML <input type="date">) and full RFC3339 timestamps.
type FlexTime struct {
	time.Time
}

func (ft *FlexTime) UnmarshalJSON(b []byte) error {
	s := strings.TrimSpace(string(b))
	if s == "" || s == "null" || s == `""` {
		ft.Time = time.Time{}
		return nil
	}
	s = strings.Trim(s, `"`)
	if s == "" {
		ft.Time = time.Time{}
		return nil
	}

	layouts := []string{
		time.RFC3339Nano,
		time.RFC3339,
		"2006-01-02 15:04:05",
		"2006-01-02",
	}
	for _, layout := range layouts {
		if t, err := time.Parse(layout, s); err == nil {
			ft.Time = t
			return nil
		}
	}
	return fmt.Errorf("format tanggal tidak valid %q (gunakan YYYY-MM-DD atau RFC3339)", s)
}

func (ft FlexTime) MarshalJSON() ([]byte, error) {
	return ft.Time.MarshalJSON()
}

func (ft FlexTime) Value() (driver.Value, error) {
	if ft.Time.IsZero() {
		return nil, nil
	}
	return ft.Time, nil
}

func (ft *FlexTime) Scan(value interface{}) error {
	if value == nil {
		ft.Time = time.Time{}
		return nil
	}
	switch v := value.(type) {
	case time.Time:
		ft.Time = v
		return nil
	case []byte:
		return ft.UnmarshalJSON([]byte(`"` + string(v) + `"`))
	case string:
		return ft.UnmarshalJSON([]byte(`"` + v + `"`))
	default:
		return fmt.Errorf("cannot scan %T into FlexTime", value)
	}
}
