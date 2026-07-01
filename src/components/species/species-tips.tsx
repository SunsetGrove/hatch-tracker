import { SPECIES_GENERAL_TIPS } from "@/lib/species-general-tips";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Static general-tips content — accordion on mobile (progressive
 * disclosure, saves vertical space), always-visible panel on desktop.
 */
export function SpeciesTips() {
  return (
    <>
      <Card className="lg:hidden">
        <CardHeader>
          <CardTitle>General Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {SPECIES_GENERAL_TIPS.map((tip) => (
              <AccordionItem key={tip.title} value={tip.title}>
                <AccordionTrigger>{tip.title}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {tip.body}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <Card className="hidden lg:block">
        <CardHeader>
          <CardTitle>General Tips</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {SPECIES_GENERAL_TIPS.map((tip) => (
            <div key={tip.title} className="space-y-1">
              <h4 className="text-sm font-medium">{tip.title}</h4>
              <p className="text-sm text-muted-foreground">{tip.body}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
