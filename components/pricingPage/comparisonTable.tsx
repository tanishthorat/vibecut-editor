import React from "react";

const ComparisonTable = () => {
  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-12 py-4 sm:py-6 lg:py-8 bg-primary-900/5 rounded-lg border border-primary-500/20">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-primary-900/30">
          <thead>
            <tr>
              <th className="py-2 sm:py-3 pl-2 pr-2 sm:pr-3 text-xs sm:text-sm text-primary-100 font-bold sticky left-0 bg-[#1f2914] rounded-t-lg text-center z-10">
                Features
              </th>
              <th className="px-2 sm:px-3 py-2 sm:py-3 text-center text-sm sm:text-base font-bold text-primary-100">
                Basic
              </th>
              <th className="px-2 sm:px-3 py-2 sm:py-3 text-center text-sm sm:text-base font-bold text-primary-100">
                Standard
              </th>
              <th className="px-2 sm:px-3 py-2 sm:py-3 text-center text-sm sm:text-base font-bold text-primary-100">
                Pro
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-primary-900/30">
            <tr>
              <td className="py-3 sm:py-4 pl-2 pr-2 sm:pr-3 text-xs sm:text-sm font-medium text-primary-300 sticky left-0 bg-[#1f2914] text-center z-10">
                Generate & Download
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                Free generation, watermarked download
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                Unlimited, no watermark (slow speed)
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                Unlimited, no watermark (fast priority)
              </td>
            </tr>
            <tr>
              <td className="py-3 sm:py-4 pl-2 pr-2 sm:pr-3 text-xs sm:text-sm font-medium text-primary-300 sticky left-0 bg-[#1f2914] text-center z-10">
                Monthly Credits
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                No credits - Top-Up Option
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                1000 credits
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                5000 credits
              </td>
            </tr>
            <tr>
              <td className="py-3 sm:py-4 pl-2 pr-2 sm:pr-3 text-xs sm:text-sm font-medium text-primary-300 sticky left-0 bg-[#1f2914] text-center z-10">
                Image Export
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                1 img (720p)
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                Unlimited (1080p)
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                Unlimited (2K+)
              </td>
            </tr>
            <tr>
              <td className="py-3 sm:py-4 pl-2 pr-2 sm:pr-3 text-xs sm:text-sm font-medium text-primary-300 sticky left-0 bg-[#1f2914] text-center z-10">
                Trailer & Video
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                1 trailer only
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                Unlimited videos (HD)
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                Unlimited videos (4K)
              </td>
            </tr>
            <tr>
              <td className="py-3 sm:py-4 pl-2 pr-2 sm:pr-3 text-xs sm:text-sm font-medium text-primary-300 sticky left-0 bg-[#1f2914] text-center z-10">
                Audio & Voiceover
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                Basic audio (5 credits each)
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                AI voiceovers & audio mix
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                Premium audio suite & custom voices
              </td>
            </tr>
            <tr>
              <td className="py-3 sm:py-4 pl-2 pr-2 sm:pr-3 text-xs sm:text-sm font-medium text-primary-300 sticky left-0 bg-[#1f2914] text-center z-10">
                Priority Support
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                Community support
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                Email support (24h)
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                Priority support (4h)
              </td>
            </tr>
            <tr>
              <td className="py-3 sm:py-4 pl-2 pr-2 sm:pr-3 text-xs sm:text-sm font-medium text-primary-300 sticky left-0 bg-[#1f2914] text-center z-10">
                Advanced Features
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                Basic templates
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                Custom branding & templates
              </td>
              <td className="px-2 sm:px-3 py-3 sm:py-4 text-xs sm:text-sm text-secondary-100 text-center">
                White-label & API access
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComparisonTable;
