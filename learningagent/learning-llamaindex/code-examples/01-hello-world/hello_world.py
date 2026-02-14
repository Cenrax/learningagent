"""
LlamaIndex Hello World - Your First RAG Application

This example demonstrates the simplest possible RAG (Retrieval-Augmented Generation)
application using LlamaIndex.

Before running:
1. Install LlamaIndex: pip install llama-index
2. Set your API key: export OPENAI_API_KEY="your-key-here"
3. Create a data folder with some .txt or .pdf files
4. Run: python hello_world.py

What this does:
1. Loads all documents from the 'data' folder
2. Creates a searchable index
3. Queries the index with your question
4. Returns an AI-generated answer based on your documents
"""

from llama_index.core import SimpleDirectoryReader, VectorStoreIndex


def main():
    print("=" * 60)
    print("LlamaIndex Hello World Example")
    print("=" * 60)

    # Step 1: Load documents from a folder
    print("\n[1] Loading documents from 'data' folder...")
    try:
        documents = SimpleDirectoryReader("data").load_data()
        print(f"✓ Loaded {len(documents)} document(s)")

        if not documents:
            print("⚠ No documents found! Create a 'data' folder with .txt or .pdf files")
            print("Example: echo 'Some content' > data/test.txt")
            return

    except FileNotFoundError:
        print("✗ Error: 'data' folder not found!")
        print("Create it: mkdir data")
        return

    # Step 2: Create an index
    # This automatically:
    # - Splits documents into chunks
    # - Converts chunks to embeddings (vectors)
    # - Stores vectors for fast searching
    print("\n[2] Creating index (this may take a moment)...")
    print("   - Chunking documents...")
    print("   - Generating embeddings...")
    print("   - Building index...")

    try:
        index = VectorStoreIndex.from_documents(documents)
        print("✓ Index created successfully")
    except Exception as e:
        print(f"✗ Error creating index: {e}")
        print("Make sure you have set your OPENAI_API_KEY environment variable")
        return

    # Step 3: Create a query engine
    print("\n[3] Creating query engine...")
    query_engine = index.as_query_engine()
    print("✓ Query engine ready")

    # Step 4: Ask a question
    print("\n[4] Asking a question...")
    print("-" * 60)

    question = "What is the main topic discussed in these documents?"
    print(f"Question: {question}")
    print("-" * 60)

    try:
        response = query_engine.query(question)
        print(f"\nAnswer:")
        print(response)
    except Exception as e:
        print(f"✗ Error querying: {e}")
        return

    print("\n" + "=" * 60)
    print("Success! You've built your first RAG application!")
    print("=" * 60)

    # Interactive mode
    print("\n[5] Interactive mode (ask more questions):")
    print("   Type 'quit' to exit")
    print("-" * 60)

    while True:
        try:
            user_question = input("\nYour question: ").strip()
            if user_question.lower() in ['quit', 'exit', 'q']:
                print("\nGoodbye!")
                break

            if not user_question:
                continue

            response = query_engine.query(user_question)
            print(f"\nAnswer: {response}\n")

        except KeyboardInterrupt:
            print("\nGoodbye!")
            break
        except Exception as e:
            print(f"Error: {e}")


if __name__ == "__main__":
    main()
