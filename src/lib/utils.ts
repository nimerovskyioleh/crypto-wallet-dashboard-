export function formatAddress(
  address: string,
  startChars = 6,
  endChars = 4,
): string {
  if (!address || address.length < startChars + endChars) {
    return address;
  }
  return `${address.slice(0, startChars)}…${address.slice(-endChars)}`;
}

export function buildExplorerUrl(
  address: string,
  chainId?: string | number,
): string {
  const chain = chainId ? String(chainId) : "1";

  const explorers: Record<string, string> = {
    "1": "https://etherscan.io",
    "11155111": "https://sepolia.etherscan.io",
    "5": "https://goerli.etherscan.io",
    "137": "https://polygonscan.com",
    "80001": "https://mumbai.polygonscan.com",
  };

  const baseUrl = explorers[chain] || "https://etherscan.io";
  return `${baseUrl}/address/${address}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand("copy");
      document.body.removeChild(textArea);
      return successful;
    } catch {
      return false;
    }
  }
}
