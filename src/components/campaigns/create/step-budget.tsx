import {
  inputClass,
  labelClass,
  type CampaignForm,
  type UpdateFn,
} from "./form-config";

export function StepBudget({
  form,
  update,
}: {
  form: CampaignForm;
  update: UpdateFn;
}) {
  return (
    <div className="space-y-5">
      <div>
        <label className={labelClass}>Total Deposit Amount (USD) *</label>
        <input
          type="number"
          className={inputClass}
          value={form.totalDeposit}
          onChange={(e) => update("totalDeposit", e.target.value)}
          placeholder="1000"
          min="1000"
        />
        {form.totalDeposit && Number(form.totalDeposit) >= 1000 && (
          <div className="mt-3 p-3 bg-bg-elevated rounded-lg text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-text-muted">Platform Fee (20%)</span>
              <span className="text-status-amber">
                ${(Number(form.totalDeposit) * 0.2).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-text-secondary">Creator Budget</span>
              <span className="text-status-green">
                ${(Number(form.totalDeposit) * 0.8).toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>CPM Rate ($/1K views) *</label>
          <input
            type="number"
            className={inputClass}
            value={form.cpmRate}
            onChange={(e) => update("cpmRate", e.target.value)}
            placeholder="2.00"
            step="0.25"
          />
        </div>
        <div>
          <label className={labelClass}>Min View Threshold</label>
          <input
            type="number"
            className={inputClass}
            value={form.minViewThreshold}
            onChange={(e) => update("minViewThreshold", e.target.value)}
            placeholder="0"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Max Payout Per Clip</label>
          <input
            type="number"
            className={inputClass}
            value={form.maxPayoutPerClip}
            onChange={(e) => update("maxPayoutPerClip", e.target.value)}
            placeholder="No limit"
          />
        </div>
        <div>
          <label className={labelClass}>Max Submissions/Day</label>
          <input
            type="number"
            className={inputClass}
            value={form.maxSubmissionsPerDay}
            onChange={(e) => update("maxSubmissionsPerDay", e.target.value)}
            placeholder="3"
          />
        </div>
      </div>
      <div className="border-t border-border pt-4">
        <label className={labelClass}>Bonus Prize (Optional)</label>
        <div className="grid grid-cols-3 gap-4">
          <input
            type="number"
            className={inputClass}
            value={form.bonusPrizeAmount}
            onChange={(e) => update("bonusPrizeAmount", e.target.value)}
            placeholder="Amount ($)"
          />
          <div className="col-span-2">
            <input
              className={inputClass}
              value={form.bonusPrizeDesc}
              onChange={(e) => update("bonusPrizeDesc", e.target.value)}
              placeholder="Selection criteria..."
            />
          </div>
        </div>
      </div>
    </div>
  );
}
