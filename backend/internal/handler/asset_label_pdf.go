package handler

import (
	"bytes"
	"fmt"
	"net/http"
	"os"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/signintech/gopdf"
	"github.com/skip2/go-qrcode"
)

type LabelItem struct {
	Title   string `json:"title"`
	Code    string `json:"code"`
	Name    string `json:"name"`
	ScanURL string `json:"scan_url"`
}

type BatchLabelRequest struct {
	Items []LabelItem `json:"items" binding:"required,min=1"`
}

func resolveFrontendOrigin(c *gin.Context) string {
	if origin := strings.TrimSpace(c.Query("origin")); origin != "" {
		return strings.TrimRight(origin, "/")
	}
	if origin := strings.TrimSpace(c.GetHeader("Origin")); origin != "" {
		return strings.TrimRight(origin, "/")
	}
	return "http://localhost:5173"
}

func loadPDFFonts(pdf *gopdf.GoPdf) error {
	regularCandidates := []string{
		`C:\Windows\Fonts\arial.ttf`,
		`C:\Windows\Fonts\segoeui.ttf`,
		`/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf`,
	}
	boldCandidates := []string{
		`C:\Windows\Fonts\arialbd.ttf`,
		`C:\Windows\Fonts\segoeuib.ttf`,
		`/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf`,
	}

	var regularPath, boldPath string
	for _, p := range regularCandidates {
		if _, err := os.Stat(p); err == nil {
			regularPath = p
			break
		}
	}
	for _, p := range boldCandidates {
		if _, err := os.Stat(p); err == nil {
			boldPath = p
			break
		}
	}
	if regularPath == "" {
		return fmt.Errorf("font TTF regular tidak ditemukan di sistem")
	}
	if boldPath == "" {
		boldPath = regularPath
	}

	if err := pdf.AddTTFFont("regular", regularPath); err != nil {
		return err
	}
	if err := pdf.AddTTFFont("bold", boldPath); err != nil {
		return err
	}
	return nil
}

func wrapTextToLines(pdf *gopdf.GoPdf, text string, maxWidth float64, maxLines int) []string {
	text = strings.TrimSpace(text)
	if text == "" {
		return nil
	}

	var lines []string
	words := strings.Fields(text)
	if len(words) == 0 {
		return nil
	}

	current := ""
	for _, w := range words {
		candidate := w
		if current != "" {
			candidate = current + " " + w
		}
		width, _ := pdf.MeasureTextWidth(candidate)
		if width <= maxWidth {
			current = candidate
		} else {
			if current != "" {
				lines = append(lines, current)
				current = w
			} else {
				// Single word wider than maxWidth: split by characters
				runes := []rune(w)
				chunk := ""
				for _, r := range runes {
					next := chunk + string(r)
					cw, _ := pdf.MeasureTextWidth(next)
					if cw <= maxWidth {
						chunk = next
					} else {
						if chunk != "" {
							lines = append(lines, chunk)
						}
						chunk = string(r)
					}
				}
				current = chunk
			}
		}
		if len(lines) >= maxLines {
			break
		}
	}

	if current != "" && len(lines) < maxLines {
		lines = append(lines, current)
	}

	return lines
}

func drawCenteredLines(pdf *gopdf.GoPdf, lines []string, x, startY, cellW, lineHeight float64) {
	for i, line := range lines {
		w, _ := pdf.MeasureTextWidth(line)
		textX := x + (cellW-w)/2
		if textX < x+2 {
			textX = x + 2
		}
		pdf.SetXY(textX, startY+float64(i)*lineHeight)
		_ = pdf.Text(line)
	}
}

func generateLabelsA4PDF(items []LabelItem) ([]byte, error) {
	pdf := &gopdf.GoPdf{}
	pdf.Start(gopdf.Config{PageSize: *gopdf.PageSizeA4}) // 595.28 x 841.89 pt

	if err := loadPDFFonts(pdf); err != nil {
		return nil, err
	}

	const (
		pageW   = 595.28
		pageH   = 841.89
		marginX = 24.0
		marginY = 10.0
		cols    = 4
		rows    = 6
		gapX    = 8.0
		gapY    = 4.0
	)

	cellW := (pageW - 2*marginX - float64(cols-1)*gapX) / float64(cols) // ~130.82 pt
	cellH := (pageH - 2*marginY - float64(rows-1)*gapY) / float64(rows) // ~133.65 pt
	perPage := cols * rows                                             // 24

	for idx, item := range items {
		if idx%perPage == 0 {
			pdf.AddPage()
		}

		posInPage := idx % perPage
		col := posInPage % cols
		row := posInPage / cols

		x := marginX + float64(col)*(cellW+gapX)
		y := marginY + float64(row)*(cellH+gapY)

		// Outer border of the label slot
		pdf.SetLineWidth(0.6)
		pdf.SetStrokeColor(30, 30, 30)
		pdf.RectFromUpperLeftWithStyle(x, y, cellW, cellH, "D")

		// Compact title at top
		title := strings.ToUpper(strings.TrimSpace(item.Title))
		if title == "" {
			title = "LABEL ASET"
		}
		_ = pdf.SetFont("bold", "", 4.8)
		pdf.SetTextColor(80, 80, 80)
		tw, _ := pdf.MeasureTextWidth(title)
		pdf.SetXY(x+(cellW-tw)/2, y+6.0)
		_ = pdf.Text(title)

		// Large QR Code aligned closely with left/right border
		qrObj, err := qrcode.New(item.ScanURL, qrcode.Medium)
		if err != nil {
			return nil, err
		}
		qrObj.DisableBorder = true
		qrBytes, err := qrObj.PNG(512)
		if err != nil {
			return nil, err
		}
		imgHolder, err := gopdf.ImageHolderByBytes(qrBytes)
		if err != nil {
			return nil, err
		}
		qrSize := cellW - 16.0 // ~114.82 pt (only 8pt left/right padding from border)
		qrX := x + (cellW-qrSize)/2
		qrY := y + 7.5
		if err := pdf.ImageByHolder(imgHolder, qrX, qrY, &gopdf.Rect{W: qrSize, H: qrSize}); err != nil {
			return nil, err
		}

		// Compact Code & Name below QR with minimal padding
		maxTextW := cellW - 6.0
		nextY := qrY + qrSize + 4.8

		if strings.TrimSpace(item.Code) != "" {
			_ = pdf.SetFont("bold", "", 4.5)
			pdf.SetTextColor(15, 15, 15)
			codeLines := wrapTextToLines(pdf, item.Code, maxTextW, 1)
			drawCenteredLines(pdf, codeLines, x, nextY, cellW, 5.0)
			nextY += float64(len(codeLines)) * 5.0
		}

		if strings.TrimSpace(item.Name) != "" {
			_ = pdf.SetFont("regular", "", 4.3)
			pdf.SetTextColor(60, 60, 60)
			nameLines := wrapTextToLines(pdf, item.Name, maxTextW, 1)
			drawCenteredLines(pdf, nameLines, x, nextY, cellW, 4.8)
		}
	}

	var buf bytes.Buffer
	if _, err := pdf.WriteTo(&buf); err != nil {
		return nil, err
	}
	return buf.Bytes(), nil
}

func serveLabelPDF(c *gin.Context, filename string, items []LabelItem) {
	pdfBytes, err := generateLabelsA4PDF(items)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Gagal membuat PDF label: " + err.Error()})
		return
	}
	c.Header("Content-Type", "application/pdf")
	c.Header("Content-Disposition", fmt.Sprintf(`inline; filename="%s"`, filename))
	c.Data(http.StatusOK, "application/pdf", pdfBytes)
}

func (h *AssetHandler) GetAssetLabelPDF(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "ID tidak valid"})
		return
	}
	asset, err := h.service.GetAssetByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"success": false, "message": "Aset tidak ditemukan"})
		return
	}

	origin := resolveFrontendOrigin(c)
	items := []LabelItem{
		{
			Title:   "BARCODE ASET",
			Code:    asset.Code,
			Name:    asset.Name,
			ScanURL: fmt.Sprintf("%s/public/aset/assets/%d", origin, asset.ID),
		},
	}
	serveLabelPDF(c, fmt.Sprintf("label-aset-%d.pdf", asset.ID), items)
}

func (h *AssetHandler) GetRoomLabelPDF(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "ID ruangan tidak valid"})
		return
	}
	room, err := h.service.GetRoomByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"success": false, "message": "Ruangan tidak ditemukan"})
		return
	}

	origin := resolveFrontendOrigin(c)
	items := []LabelItem{
		{
			Title:   "BARCODE RUANGAN",
			Code:    room.Code,
			Name:    room.Name,
			ScanURL: fmt.Sprintf("%s/public/aset/rooms/%d", origin, room.ID),
		},
	}
	serveLabelPDF(c, fmt.Sprintf("label-ruangan-%d.pdf", room.ID), items)
}

func (h *AssetHandler) GetRoomAssetsLabelsPDF(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "ID ruangan tidak valid"})
		return
	}
	room, err := h.service.GetRoomByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"success": false, "message": "Ruangan tidak ditemukan"})
		return
	}
	assets, err := h.service.GetAssetsByLocation(room.Name)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "Gagal memuat aset ruangan"})
		return
	}
	if len(assets) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Belum ada aset di ruangan ini untuk dicetak"})
		return
	}

	origin := resolveFrontendOrigin(c)
	items := make([]LabelItem, 0, len(assets))
	for _, a := range assets {
		items = append(items, LabelItem{
			Title:   "BARCODE ASET",
			Code:    a.Code,
			Name:    a.Name,
			ScanURL: fmt.Sprintf("%s/public/aset/assets/%d", origin, a.ID),
		})
	}
	serveLabelPDF(c, fmt.Sprintf("label-aset-ruangan-%d.pdf", room.ID), items)
}

func (h *AssetHandler) PostBatchLabelsPDF(c *gin.Context) {
	var req BatchLabelRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "Data label tidak valid: " + err.Error()})
		return
	}
	serveLabelPDF(c, "label-barcode-a4.pdf", req.Items)
}
