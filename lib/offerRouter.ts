import { AnswerValue, OfferRule, QuizTemplate } from '@/types/quiz';

export interface ResolvedOfferMatch {
  offer: OfferRule;
  trackingUrl: string;
  matchedReason: string;
  subId: string;
  userFirstName?: string;
}

/**
 * Evaluates user answers against the template's OfferRule list
 * and builds the live affiliate tracking URL with dynamic sub_id parameters.
 */
export function resolveMatchedOffer(
  template: QuizTemplate,
  answers: Record<string, AnswerValue>,
  sessionId: string
): ResolvedOfferMatch {
  const collectedTags: string[] = [];
  let sliderNumericValue: number | null = null;
  let userFirstName: string | undefined;

  for (const q of template.questions) {
    const val = answers[q.id];
    if (val === undefined || val === null) continue;

    if (q.type === 'range_slider' && typeof val === 'number') {
      sliderNumericValue = val;
    } else if (q.type === 'text_input' && typeof val === 'string') {
      if (q.inputConfig?.validationType === 'text' && val.trim().length > 0) {
        userFirstName = val.trim().split(' ')[0];
      }
    } else if (q.options) {
      const selectedLabels = Array.isArray(val) ? val : [String(val)];
      for (const opt of q.options) {
        if (selectedLabels.includes(opt.label) || selectedLabels.includes(opt.id)) {
          collectedTags.push(opt.tag);
        }
      }
    }
  }

  let matchedOffer: OfferRule | undefined;
  let matchedReason = 'Default High-Intent Funnel Rule';

  for (const rule of template.offers) {
    if (rule.conditionTag === 'default') continue;

    // Numeric slider threshold rule (e.g. slider_gte_10000)
    const sliderMatch = rule.conditionTag.match(/^slider_(gte|lte|gt|lt)_(\d+)$/);
    if (sliderMatch && sliderNumericValue !== null) {
      const op = sliderMatch[1];
      const threshold = parseInt(sliderMatch[2], 10);
      const passed =
        (op === 'gte' && sliderNumericValue >= threshold) ||
        (op === 'gt' && sliderNumericValue > threshold) ||
        (op === 'lte' && sliderNumericValue <= threshold) ||
        (op === 'lt' && sliderNumericValue < threshold);

      if (passed) {
        matchedOffer = rule;
        matchedReason = `Rule matched: slider (${sliderNumericValue.toLocaleString()}) >= ${threshold.toLocaleString()}`;
        break;
      }
      continue;
    }

    // Tag OR condition (e.g. 'pendencias_cpf|aprovacao_rapida')
    const targetTags = rule.conditionTag.split('|').map((t) => t.trim());
    const hitTag = targetTags.find((t) => collectedTags.includes(t));
    if (hitTag) {
      matchedOffer = rule;
      matchedReason = `Rule matched: tag "${hitTag}"`;
      break;
    }
  }

  if (!matchedOffer) {
    matchedOffer =
      template.offers.find((o) => o.conditionTag === 'default') ?? template.offers[0];
  }

  const variantSlug = template.variantName.toLowerCase().includes('b')
    ? 'variant_b'
    : 'variant_a';

  let subId: string;
  let trackingUrl: string;

  if (template.theme.brand === 'dinfacil') {
    const primaryTag = collectedTags[collectedTags.length - 1] || 'perfil_padrao';
    subId = `quiz_br_${variantSlug}_${primaryTag}`;
    const separator = matchedOffer.baseAffiliateUrl.includes('?') ? '&' : '?';
    trackingUrl = `${matchedOffer.baseAffiliateUrl}${separator}sub_id=${encodeURIComponent(
      subId
    )}&session=${encodeURIComponent(sessionId)}`;
  } else {
    const debtBucket =
      sliderNumericValue !== null
        ? `us_debt_${Math.round(sliderNumericValue / 1000)}k`
        : 'us_credit_match';
    subId = debtBucket;
    const separator = matchedOffer.baseAffiliateUrl.includes('?') ? '&' : '?';
    trackingUrl = `${matchedOffer.baseAffiliateUrl}${separator}sub1=${encodeURIComponent(
      subId
    )}&sub2=${encodeURIComponent(variantSlug)}&session=${encodeURIComponent(sessionId)}`;
  }

  return {
    offer: matchedOffer,
    trackingUrl,
    matchedReason,
    subId,
    userFirstName,
  };
}
