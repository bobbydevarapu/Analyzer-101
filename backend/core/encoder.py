"""Small CPU runtime for the quantized MiniLM sentence encoder."""

from functools import lru_cache
from threading import Lock

from huggingface_hub import hf_hub_download
import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

MODEL_REPO = "sentence-transformers/all-MiniLM-L6-v2"
MODEL_REVISION = "1110a243fdf4706b3f48f1d95db1a4f5529b4d41"
MODEL_FILE = "onnx/model_quint8_avx2.onnx"
MAX_LENGTH = 256
WINDOW = MAX_LENGTH - 2
STEP = WINDOW - 32


def cache_model_files():
    return tuple(
        hf_hub_download(MODEL_REPO, filename, revision=MODEL_REVISION)
        for filename in ("tokenizer.json", MODEL_FILE)
    )


class MiniLMEncoder:
    def __init__(self, tokenizer_path, model_path):
        self.tokenizer = Tokenizer.from_file(tokenizer_path)
        self.tokenizer.no_padding()
        self.tokenizer.no_truncation()
        self.pad_id = self.tokenizer.token_to_id("[PAD]")
        self.cls_id = self.tokenizer.token_to_id("[CLS]")
        self.sep_id = self.tokenizer.token_to_id("[SEP]")

        options = ort.SessionOptions()
        options.intra_op_num_threads = 1
        options.inter_op_num_threads = 1
        options.enable_cpu_mem_arena = False
        options.enable_mem_pattern = False
        self.session = ort.InferenceSession(model_path, options, providers=["CPUExecutionProvider"])
        self.input_names = {value.name for value in self.session.get_inputs()}

    def chunks(self, text):
        tokens = self.tokenizer.encode(text, add_special_tokens=False).ids
        for start in range(0, max(1, len(tokens)), STEP):
            yield [self.cls_id, *tokens[start:start + WINDOW], self.sep_id]
            if start + WINDOW >= len(tokens):
                break

    def encode(self, chunks):
        vectors = []
        for start in range(0, len(chunks), 4):
            batch = chunks[start:start + 4]
            shape = (len(batch), max(map(len, batch)))
            ids = np.full(shape, self.pad_id, dtype=np.int64)
            mask = np.zeros(shape, dtype=np.int64)
            for index, tokens in enumerate(batch):
                ids[index, :len(tokens)] = tokens
                mask[index, :len(tokens)] = 1
            inputs = {"input_ids": ids, "attention_mask": mask, "token_type_ids": np.zeros_like(ids)}
            hidden = self.session.run(["last_hidden_state"], {key: inputs[key] for key in self.input_names})[0]
            vectors.append(np.einsum("btd,bt->bd", hidden, mask.astype(np.float32)) / mask.sum(axis=1, keepdims=True))
        return np.concatenate(vectors, axis=0)


_model_lock = Lock()


@lru_cache(maxsize=1)
def _load_model():
    return MiniLMEncoder(*cache_model_files())


def get_model():
    with _model_lock:
        return _load_model()
