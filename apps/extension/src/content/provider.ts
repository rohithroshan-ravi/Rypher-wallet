/**
 * Rivex Ethereum Provider
 * Injected into page context to provide window.ethereum
 * Compatible with EIP-1193 and MetaMask API
 */

interface RequestArguments {
  method: string;
  params?: unknown[] | Record<string, unknown>;
}

class RivexProvider {
  public isRivex = true;
  public isMetaMask = true; // For compatibility
  public isConnected = true;
  
  private _chainId: string = '0x1';
  private _selectedAddress: string | null = null;
  private _eventListeners: Map<string, Set<Function>> = new Map();

  constructor() {
    this.initialize();
  }

  private async initialize() {
    // Request initial state from background
    // TODO: Implement communication with background script
  }

  // EIP-1193: request method
  public async request(args: RequestArguments): Promise<unknown> {
    const { method, params = [] } = args;

    switch (method) {
      case 'eth_requestAccounts':
        return await this.requestAccounts();

      case 'eth_accounts':
        return this._selectedAddress ? [this._selectedAddress] : [];

      case 'eth_chainId':
        return this._chainId;

      case 'net_version':
        return parseInt(this._chainId, 16).toString();

      case 'eth_sendTransaction':
        return await this.sendTransaction((params as any[])[0] as any);

      case 'eth_signTransaction':
        return await this.signTransaction((params as any[])[0] as any);

      case 'personal_sign':
        return await this.personalSign(params as any[]);

      case 'eth_sign':
        return await this.ethSign(params as any[]);

      case 'eth_signTypedData':
      case 'eth_signTypedData_v3':
      case 'eth_signTypedData_v4':
        return await this.signTypedData(params as any[]);

      case 'wallet_switchEthereumChain':
        return await this.switchChain((params as any[])[0] as any);

      case 'wallet_addEthereumChain':
        return await this.addChain((params as any[])[0] as any);

      // Read-only methods - forward to RPC
      case 'eth_blockNumber':
      case 'eth_call':
      case 'eth_estimateGas':
      case 'eth_gasPrice':
      case 'eth_getBalance':
      case 'eth_getBlockByNumber':
      case 'eth_getCode':
      case 'eth_getTransactionByHash':
      case 'eth_getTransactionReceipt':
      case 'eth_getTransactionCount':
        return await this.forwardToRPC(method, params);

      default:
        throw new Error(`Unsupported method: ${method}`);
    }
  }

  private async requestAccounts(): Promise<string[]> {
    // TODO: Show approval popup
    // For now, return connected account if unlocked
    if (this._selectedAddress) {
      return [this._selectedAddress];
    }

    // Send message to background to get accounts
    const response = await this.sendMessageToBackground({
      type: 'ETH_REQUEST_ACCOUNTS',
    });

    if (response.success && response.data) {
      this._selectedAddress = response.data[0];
      this.emit('accountsChanged', response.data);
      return response.data;
    }

    throw new Error('User rejected request or wallet is locked');
  }

  private async sendTransaction(tx: any): Promise<string> {
    // TODO: Show transaction approval popup
    const response = await this.sendMessageToBackground({
      type: 'ETH_SEND_TRANSACTION',
      payload: { transaction: tx },
    });

    if (response.success) {
      return response.data.txHash;
    }

    throw new Error(response.error || 'Transaction failed');
  }

  private async signTransaction(tx: any): Promise<string> {
    const response = await this.sendMessageToBackground({
      type: 'SEND_TRANSACTION',
      payload: { transaction: tx },
    });

    if (response.success) {
      return response.data.signedTx;
    }

    throw new Error(response.error || 'Signing failed');
  }

  private async personalSign(params: any): Promise<string> {
    const message = (params as any[])[0];

    const response = await this.sendMessageToBackground({
      type: 'SIGN_MESSAGE',
      payload: { message },
    });

    if (response.success) {
      return response.data.signature;
    }

    throw new Error(response.error || 'Signing failed');
  }

  private async ethSign(params: any): Promise<string> {
    return await this.personalSign(params);
  }

  private async signTypedData(_params: any): Promise<string> {
    // TODO: Implement typed data signing
    throw new Error('Typed data signing not yet implemented');
  }

  private async switchChain(params: { chainId: string }): Promise<null> {
    const { chainId } = params;

    const response = await this.sendMessageToBackground({
      type: 'SWITCH_NETWORK',
      payload: { chainId: parseInt(chainId, 16) },
    });

    if (response.success) {
      this._chainId = chainId;
      this.emit('chainChanged', chainId);
      return null;
    }

    throw new Error(response.error || 'Failed to switch chain');
  }

  private async addChain(params: any): Promise<null> {
    // TODO: Show add chain approval popup
    const response = await this.sendMessageToBackground({
      type: 'ADD_NETWORK',
      payload: params,
    });

    if (response.success) {
      return null;
    }

    throw new Error(response.error || 'Failed to add chain');
  }

  private async forwardToRPC(_method: string, _params: any): Promise<unknown> {
    // TODO: Forward to current network's RPC
    throw new Error('RPC forwarding not yet implemented');
  }

  private async sendMessageToBackground(message: any): Promise<any> {
    return new Promise((resolve) => {
      // @ts-ignore - chrome is available in content script
      chrome.runtime.sendMessage(message, (response) => {
        resolve(response);
      });
    });
  }

  // Event emitter methods
  public on(event: string, listener: Function): void {
    if (!this._eventListeners.has(event)) {
      this._eventListeners.set(event, new Set());
    }
    this._eventListeners.get(event)!.add(listener);
  }

  public removeListener(event: string, listener: Function): void {
    const listeners = this._eventListeners.get(event);
    if (listeners) {
      listeners.delete(listener);
    }
  }

  private emit(event: string, ...args: any[]): void {
    const listeners = this._eventListeners.get(event);
    if (listeners) {
      listeners.forEach((listener) => {
        try {
          listener(...args);
        } catch (error) {
          console.error('Error in event listener:', error);
        }
      });
    }
  }

  // Legacy MetaMask methods
  public enable(): Promise<string[]> {
    return this.requestAccounts();
  }

  public sendAsync(payload: any, callback: Function): void {
    this.request(payload)
      .then((result) => callback(null, { result }))
      .catch((error) => callback(error));
  }

  public send(methodOrPayload: string | any, paramsOrCallback?: any): Promise<any> {
    if (typeof methodOrPayload === 'string') {
      // send(method, params) format
      return this.request({
        method: methodOrPayload,
        params: paramsOrCallback,
      });
    } else {
      // send(payload, callback) format
      return new Promise((resolve, reject) => {
        this.sendAsync(methodOrPayload, (error: any, response: any) => {
          if (error) {
            reject(error);
          } else {
            resolve(response.result);
          }
        });
      });
    }
  }
}

// Inject provider into window
if (!('ethereum' in window)) {
  (window as any).ethereum = new RivexProvider();
  
  // Announce provider
  window.dispatchEvent(new Event('ethereum#initialized'));
}

console.log('Rivex Wallet provider injected');
