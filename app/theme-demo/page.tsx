import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { Sun, Moon, Monitor, Palette } from "lucide-react"

export default function ThemeDemoPage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Theme Demo</h1>
            <p className="text-muted-foreground">
              Experience the dark and light theme system
            </p>
          </div>
          <ThemeToggle />
        </div>

        {/* Theme Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sun className="h-5 w-5" />
                Light Theme
              </CardTitle>
              <CardDescription>
                Clean and bright interface for daytime use
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="h-4 bg-primary rounded"></div>
                <div className="h-4 bg-secondary rounded"></div>
                <div className="h-4 bg-muted rounded"></div>
                <div className="h-4 bg-accent rounded"></div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Moon className="h-5 w-5" />
                Dark Theme
              </CardTitle>
              <CardDescription>
                Easy on the eyes for nighttime browsing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="h-4 bg-primary rounded"></div>
                <div className="h-4 bg-secondary rounded"></div>
                <div className="h-4 bg-muted rounded"></div>
                <div className="h-4 bg-accent rounded"></div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Monitor className="h-5 w-5" />
                System Theme
              </CardTitle>
              <CardDescription>
                Automatically follows your system preference
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="outline">Auto</Badge>
            </CardContent>
          </Card>
        </div>

        {/* Color Palette Demo */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Color Palette
            </CardTitle>
            <CardDescription>
              All colors automatically adapt to the current theme
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Primary</h4>
                <div className="h-12 bg-primary rounded-lg border"></div>
                <p className="text-xs text-muted-foreground">Primary actions</p>
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Secondary</h4>
                <div className="h-12 bg-secondary rounded-lg border"></div>
                <p className="text-xs text-muted-foreground">Secondary actions</p>
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Muted</h4>
                <div className="h-12 bg-muted rounded-lg border"></div>
                <p className="text-xs text-muted-foreground">Backgrounds</p>
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Accent</h4>
                <div className="h-12 bg-accent rounded-lg border"></div>
                <p className="text-xs text-muted-foreground">Highlights</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Interactive Elements */}
        <Card>
          <CardHeader>
            <CardTitle>Interactive Elements</CardTitle>
            <CardDescription>
              All components automatically adapt to the current theme
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Button>Primary Button</Button>
              <Button variant="secondary">Secondary Button</Button>
              <Button variant="outline">Outline Button</Button>
              <Button variant="ghost">Ghost Button</Button>
              <Badge>Badge</Badge>
              <Badge variant="secondary">Secondary Badge</Badge>
              <Badge variant="outline">Outline Badge</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Text Examples */}
        <Card>
          <CardHeader>
            <CardTitle>Typography</CardTitle>
            <CardDescription>
              Text colors automatically adjust for optimal contrast
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-2xl font-bold text-foreground">Heading Text</h3>
              <p className="text-muted-foreground">
                This is muted text that provides additional context without being too prominent.
              </p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">
                This text is inside a muted background container.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


