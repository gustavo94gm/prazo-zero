package templates

import (
	"embed"
	"html/template"
)

//go:embed emails/*.html emails/*.txt
var EmailFiles embed.FS

func LoadHTMLTemplates() (*template.Template, error) {
	return template.ParseFS(EmailFiles, "emails/*.html")
}

func LoadTextTemplates() (*template.Template, error) {
	return template.ParseFS(EmailFiles, "emails/*.txt")
}
